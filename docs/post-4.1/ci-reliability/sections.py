import re,sys,datetime as d
D = "logs"  # the downloaded job logs (gh api repos/<owner>/<repo>/actions/jobs/<id>/logs), named s-<jobid>.log
f=lambda s:d.datetime.fromisoformat(s[:26]+'+00:00')
for j,label in [("153136226714","M1 PR attempt 2 (49708654286), success"),("153097269431","K1 PR 460b0f89 (49697918131), success"),("153121609615","main 710b5148 (49705703980), cancelled at 30 min")]:
    L=open(f"{D}/s-{j}.log",encoding='utf-8',errors='ignore').read().split('\n')
    L=[l.lstrip('﻿') for l in L]
    def first(pat):
        for l in L:
            if re.search(pat,l): return f(l[:27])
    last=[l for l in L if re.match(r'\d{4}-',l)][-1]
    ev={"job start":f(L[0][:27]),
        "npm ci start":first(r"##\[group\]Run npm ci"),
        "stack start":first(r"##\[group\]Run \./\.github/actions/local-stack"),
        "db reset end":first(r"stack\.__run_2;outcome"),
        "selftest start":first(r"##\[group\]Run npm run selftest"),
        "[db] list":first(r"\[db\] selftest/db"),
        "[build]":first(r"\[build\] production"),
        "[app] starting":first(r"\[app\] starting"),
        "[static]":first(r"\] \[static\] selftest|^\S+ \[static\] selftest"),
        "[app] suite":first(r"^\S+ \[app\] selftest/app"),
        "result":first(r"passed, \d+ failed"),
        "last line":f(last[:27])}
    print("==",label)
    prev=None
    for k,v in ev.items():
        print(f"  {k:16} {v.strftime('%H:%M:%S') if v else '-'}", f"(+{(v-prev).total_seconds()/60:.1f} min)" if v and prev else "")
        if v: prev=v
