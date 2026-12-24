"""What an environment runs: its website's commit and, for staging, its database's migrations. READS ONLY.

SIDE=staging         .github/workflows/environment-facts.yml: nightly, and first in every Golden School walk. No Vercel
                     token: the commit is the one staging.yml last put on staging, read from its runs at GitHub.
SIDE=staging-update  the last step of .github/workflows/staging.yml, after the owner's approval: the commit is read at
                     Vercel itself, and production's project must refuse staging's token.
SIDE=production      .github/workflows/production-facts.yml: by hand, in the protected environment `production`.
What is red is written in environment-facts.yml's header.
"""
import json, os, re, subprocess, sys, urllib.error, urllib.request

out = open(os.environ['GITHUB_STEP_SUMMARY'], 'a')
red = []
def say(s=''):
    print(s); out.write(s + '\n')
def git(*a):
    return subprocess.run(['git', *a], capture_output=True, text=True)
def http(url, token, body=None):
    req = urllib.request.Request(url, data=json.dumps(body).encode() if body is not None else None,
          headers={'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json', 'User-Agent': 'pintar-facts'},
          method='POST' if body is not None else 'GET')
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read() or b'null')

def migrations_at(commit):
    r = git('ls-tree', '--name-only', commit, 'supabase/migrations/')
    if r.returncode:
        return None
    return sorted(os.path.basename(p).split('_', 1)[0] for p in r.stdout.split() if p.endswith('.sql'))

def code_diff(a, b):
    r = git('diff', '--name-only', a, b)
    if r.returncode:
        return None
    return [p for p in r.stdout.split() if not p.startswith(('docs/', '.github/', 'audit/')) and not p.endswith('.md')]

def deployment_on(domain, project):
    # A token limited to one project may be refused the alias, which can belong to the team. Then the project itself is
    # asked, and its live deployment counts only if it carries this very domain.
    try:
        alias = http('https://api.vercel.com/v4/aliases/' + domain, os.environ['VERCEL_TOKEN'])
        return alias.get('deploymentId') or (alias.get('alias') or {}).get('deploymentId')
    except urllib.error.HTTPError as e:
        if e.code not in (401, 403, 404):
            raise
        refused = e.code
    live = ((http('https://api.vercel.com/v9/projects/' + project, os.environ['VERCEL_TOKEN']) or {}).get('targets') or {}).get('production') or {}
    if not live.get('id') or domain not in (live.get('alias') or []):
        raise RuntimeError('the alias was refused (HTTP %d) and the project %s shows no live deployment on %s' % (refused, project, domain))
    print('The alias was refused (HTTP %d); read through the project %s.' % (refused, project))
    return live['id']

def app_commit(domain, project):
    dep_id = deployment_on(domain, project)
    dep = http('https://api.vercel.com/v13/deployments/' + dep_id, os.environ['VERCEL_TOKEN'])
    meta = dep.get('meta') or {}
    git_src = dep.get('gitSource') or {}
    sha = meta.get('githubCommitSha') or git_src.get('sha') or meta.get('gitCommitSha')
    return {'deployment': dep_id, 'project': dep.get('name'), 'state': dep.get('readyState'),
            'created': dep.get('createdAt'), 'sha': sha, 'meta_keys': sorted(meta), 'source': dep.get('source')}

def last_update():
    """The commit staging.yml last put on staging. A run that never got past the approval changed nothing and is passed
    over. A run that worked on staging and didn't end well leaves staging in a state nobody can read here: red."""
    base = 'https://api.github.com/repos/%s/actions/' % os.environ['GITHUB_REPOSITORY']
    runs = http(base + 'workflows/staging.yml/runs?branch=main&event=workflow_dispatch&per_page=100', os.environ['GITHUB_TOKEN'])['workflow_runs']
    for run in sorted(runs, key=lambda r: r.get('run_started_at') or r['created_at'], reverse=True):   # a repeated run counts from its repetition
        if run.get('conclusion') != 'success':
            jobs = http(base + 'runs/%d/jobs?filter=all&per_page=100' % run['id'], os.environ['GITHUB_TOKEN'])['jobs']
            if not any(j.get('steps') for j in jobs):
                continue
            raise RuntimeError('the last update (run %d) %s' % (run['id'], 'is not finished' if run.get('status') != 'completed' else 'did not end well'))
        m = re.fullmatch(r'staging · ([0-9a-f]{40})', run.get('display_title') or '')
        if not m:
            raise RuntimeError('the last update (run %d) does not say which commit it put on staging' % run['id'])
        return {'deployment': 'staging.yml, run %d' % run['id'], 'project': None, 'state': 'success', 'sha': m[1], 'meta_keys': [], 'source': None}
    raise RuntimeError('staging.yml has not updated staging yet')

MAY_DO_MORE = """with
  rol as (select * from pg_roles where rolname = current_user),
  ours as (select oid, nspname from pg_namespace where nspname !~ '^pg_' and nspname <> 'information_schema' and has_schema_privilege(oid, 'USAGE')),
  rel as (select c.oid, c.relkind, n.nspname, c.relname, exists (select 1 from pg_depend d where d.objid = c.oid and d.classid = 'pg_class'::regclass and d.deptype = 'e') as of_extension
            from pg_class c join ours n on n.oid = c.relnamespace)
select concat_ws(', ',
    case when exists (select 1 from rol where rolsuper or rolcreaterole or rolcreatedb or rolreplication or rolbypassrls) then 'its role has special rights' end,
    case when exists (select 1 from pg_auth_members m join rol on m.member = rol.oid) then 'it belongs to another role' end,
    case when has_database_privilege(current_database(), 'CREATE') then 'it can make schemas' end,
    case when exists (select 1 from pg_namespace where nspname !~ '^pg_' and has_schema_privilege(oid, 'CREATE')) then 'it can make tables' end,
    case when exists (select 1 from rel where relkind in ('r', 'p', 'v', 'm', 'f')
                         and (has_table_privilege(oid, 'INSERT, UPDATE, DELETE, TRUNCATE') or has_any_column_privilege(oid, 'INSERT, UPDATE'))) then 'it can write in a table' end,
    case when exists (select 1 from rel where case when relkind = 'S' then has_sequence_privilege(oid, 'USAGE, UPDATE') end) then 'it can move a counter' end,
    case when exists (select 1 from rel where relkind in ('r', 'p', 'v', 'm', 'f') and not of_extension
                         and (nspname, relname) <> ('supabase_migrations', 'schema_migrations') and has_any_column_privilege(oid, 'SELECT')) then 'it can read another table' end,
    case when exists (select 1 from rel join pg_attribute a on a.attrelid = rel.oid where (nspname, relname) = ('supabase_migrations', 'schema_migrations')
                         and a.attnum > 0 and not a.attisdropped and a.attname <> 'version' and has_column_privilege(rel.oid, a.attnum, 'SELECT')) then 'it can read more of the migrations than their versions' end,
    case when exists (select 1 from pg_proc p join ours n on n.oid = p.pronamespace
                       where p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype) and has_function_privilege(p.oid, 'EXECUTE')
                         and not exists (select 1 from pg_depend d where d.objid = p.oid and d.classid = 'pg_proc'::regclass and d.deptype = 'e')) then 'it can run a function with its owner''s rights' end)"""

def small_login(url):
    """The nightly check's login may read the applied versions and nothing else. Its address must name staging's project."""
    if os.environ['PRODUCTION_SUPABASE_PROJECT_REF'] in url or os.environ['STAGING_SUPABASE_PROJECT_REF'] not in url:
        raise RuntimeError("the address does not name staging's project")
    more = ' '.join(psql(url, MAY_DO_MORE)).strip()
    if more:
        raise RuntimeError('this login may do more than read the versions: %s' % more)
    say('The login of this check can read the applied versions and change nothing.')

def psql(url, query):
    r = subprocess.run(['psql', url, '-qAtX', '-v', 'ON_ERROR_STOP=1',
                        '-c', 'begin transaction read only',
                        '-c', query,
                        '-c', 'rollback'], capture_output=True, text=True, timeout=60)
    if r.returncode:
        raise RuntimeError((r.stderr.strip().splitlines() or ['psql failed'])[-1][:200])
    return r.stdout.splitlines()

def applied(url):
    return sorted(v for v in psql(url, 'select version from supabase_migrations.schema_migrations') if v.isdigit())

main = git('rev-parse', 'origin/main').stdout.strip()
main_mig = migrations_at(main)
if os.environ.get('PLANT') == 'true':
    main = git('hash-object', '-t', 'tree', '/dev/null').stdout.strip()
    main_mig = []
    say('**PLANTED:** main is replaced by an empty tree; staging must read as drifted.')
say('### Environment facts')
say()
say('main: `%s`, %d migrations' % (main[:12], len(main_mig)))
say()
side = os.environ['SIDE']
if side in ('staging', 'staging-update'):
    envs = [('staging', os.environ.get('STAGING_DOMAIN'), os.environ['STAGING_DB_URL'], 'pintar40-staging')]
    say('Staging only. Production has its own check, by hand: production-facts.yml.')
    if side == 'staging':
        say('The commit is the one staging.yml last put on staging; the website itself is asked at the end of each update.')
elif side == 'production':
    envs = [('production', os.environ['PRODUCTION_DOMAIN'], None, 'pintar40')]
else:
    sys.exit('SIDE is none of staging, staging-update and production')
prod_note = None
staging_project = None
say('| Environment | Read from | App commit | Migrations applied | Migrations at the app commit | Verdict |')
say('|---|---|---|---|---|---|')
for name, domain, db_url, project in envs:
    notes = []
    try:
        app = last_update() if side == 'staging' else app_commit(domain, project)
    except Exception as e:
        app = None
        notes.append('app not readable: %s' % e)
    mig = None
    if db_url:
        try:
            if side == 'staging':
                small_login(db_url)
            mig = applied(db_url)
        except Exception as e:
            notes.append('migrations not readable: %s' % e)
    sha = app and app['sha']
    if app and not sha:
        notes.append('the deployment carries no commit (meta keys: %s; source: %s)' % (', '.join(app['meta_keys']) or 'none', app['source']))
    at = migrations_at(sha) if sha else None
    if sha and at is None:
        notes.append('commit %s is not in this repository' % sha[:12])
    if mig is not None and at is not None and mig != at:
        extra = sorted(set(mig) - set(at)); missing = sorted(set(at) - set(mig))
        notes.append('database and app out of step: applied but not in the app %s; in the app but not applied %s' % (extra[:5], missing[:5]))
    if name == 'staging':
        if sha and at is not None:
            d = code_diff(sha, main)
            if d is None or d:
                notes.append('staging app is not main\'s code (%s)' % ('unreadable diff' if d is None else '%d file(s) differ, e.g. %s' % (len(d), ', '.join(d[:3]))))
        if mig is not None and mig != main_mig:
            notes.append('staging migrations are not main\'s (%d applied, %d on main)' % (len(mig), len(main_mig)))
    elif sha and at is not None:
        d = code_diff(sha, main)
        prod_note = ('%d code file(s) differ from main' % len(d)) if d else 'the same code as main'
    verdict = 'RED' if notes else 'GREEN'
    if notes:
        red.extend('%s: %s' % (name, n) for n in notes)
    dep = '%s (%s)' % (app['deployment'], app['state']) if app else '-'
    say('| %s | %s | `%s` | %s | %s | %s |' % (name, dep, (sha or '-')[:12], len(mig) if mig is not None else ('not read' if not db_url else '-'), len(at) if at is not None else '-', verdict))
    if name == 'staging':
        staging_project = app and app.get('project')
say()
# 4.1 stage 0: staging's token must open staging's project and not production's. Production's project is
# asked for by name; only a refusal (401, 403 or 404) is good. That the name is right is shown by the production side,
# which must be able to read it.
other = 'https://api.vercel.com/v9/projects/pintar40'
if side == 'staging-update':
    try:
        http(other, os.environ['VERCEL_TOKEN'])
        red.append("staging: this token also opens production's project; it must be one for staging's project alone")
    except urllib.error.HTTPError as e:
        if e.code in (401, 403, 404):
            say("Production's project refuses this token (HTTP %d), as it must." % e.code)
        else:
            red.append("staging: whether production's project refuses this token is not known (HTTP %d)" % e.code)
    except Exception as e:
        red.append("staging: whether production's project refuses this token is not known (%s)" % str(e)[:100])
elif side == 'production':
    try:
        if (http(other, os.environ['VERCEL_TOKEN']) or {}).get('name') != 'pintar40':
            raise RuntimeError('another name came back')
        say("Production's project answers to the name the staging check asks for.")
    except Exception as e:
        red.append("production: its project is not readable under the name pintar40: %s" % str(e)[:100])
say()
# BOB-25 / Gate 3: the app's own email (activation codes, the card, recovery) needs the four
# sending settings on staging's Vercel project, Production target. NAMES ONLY: the listing is
# read with decrypt=false and only each entry's key and targets are looked at; no value is
# read, compared or printed. Production gets them at the Gate 8 release (GATE-0-FACTS §2).
if side == 'staging-update':
    perlu = ['PINTAR_SMTP_HOST', 'PINTAR_SMTP_PORT', 'PINTAR_SMTP_USER', 'PINTAR_SMTP_PASSWORD']
    try:
        if not staging_project:
            raise RuntimeError('the staging app project is not known')
        listing = http('https://api.vercel.com/v9/projects/%s/env?decrypt=false' % staging_project, os.environ['VERCEL_TOKEN'])
        ada = {e.get('key') for e in (listing or {}).get('envs', []) if 'production' in (e.get('target') or [])}
        kurang = [k for k in perlu if k not in ada]
        say('Staging email settings (%s, Production target, names only): %s' % (staging_project,
            'all four present' if not kurang else 'MISSING ' + ', '.join(kurang)))
        if kurang:
            red.append('staging: the app cannot send its own email; missing %s' % ', '.join(kurang))
    except Exception as e:
        red.append('staging: email settings not readable: %s' % str(e)[:200])
say()
if prod_note:
    say('Production runs %s (a production release is a deliberate step, D-004; not red). Its database is not read by this check: that needs Yazid\'s permission.' % prod_note)
for r in red:
    say('- RED ' + r)
if red:
    sys.exit(1)
say('GREEN: %s runs what it should.' % envs[0][0])
