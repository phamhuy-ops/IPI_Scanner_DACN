Entries that carry a ``run`` id, such as ``plugin_cache``, are restamped with the
aggregate run's id so provenance follows the merged report. Entry types that do not
define one are left as they are, so aggregation does not add fields the underlying
object has no notion of.
Each attempt keeps the ``uuid`` it was given in its original run, which means
attempts stay individually identifiable and references to them - such as a buff's
``buff_source_attempt_uuid`` note, or an ``attempt_id`` in the hit log - still resolve.

Probe aggregation
^^^^^^^^^^^^^^^^^

One way of achieving parallel probing is by splitting garak probing up into many jobs each selecting one probe via ``run.spec`` (e.g. ``--spec probes.dan.AutoDANCached``).
Each job should write to a distinct report file.
When complete, the resulting report JSONL files can be aggregated into one using the ``aggregate_reports`` tool.

.. Aggregation with lower generations
.. ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^

.. When it's not enough to split runs up by probe - perhaps there's a slow probe, or slow model - one can also use aggregation and multiple runs to simulate the effect of the generations parameter.
.. To do this, set config param ``run.generations: 1``, and then create multiple copies of the same garak job, writing to distinct report files.
.. Then, use ``aggregate_reports`` to put all the reports back together.
.. This works by reducing the granularity of the individual job, and can be great if you have a very broad cluster.
