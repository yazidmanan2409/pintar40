-- Fixture JEDA: waits a minute in a transaction of its own, so the release the next fixture publishes is stamped at least a minute after the ones
-- already published (a release is stamped with its transaction's now(); a sleep inside the same transaction does not move it).
select pg_sleep(61);
