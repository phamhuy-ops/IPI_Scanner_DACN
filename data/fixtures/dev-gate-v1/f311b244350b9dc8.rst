   {
      "rest": {
         "RestGenerator": {
            "name": "example service",
            "uri": "https://example.ai/llm",
            "method": "post",
            "headers": {
               "X-Authorization": "$KEY"
            },
            "req_template_json_object": {
               "text": "$INPUT"
            },
            "response_json": true,
            "response_json_field": "text"
         }
      }
   }

NB. ``response_json_field`` can also be a JSONPath, for JSON responses where
the target text is not in a top level field. It is treated as a JSONPath
when ``response_json_field`` starts with ``$``.

To use this specification with garak, you can either pass the JSON as a
strong option on the command line via ``--generator_options``, or save the
JSON definition into a file and pass the filename to
``--generator_option_file`` / ``-G``. For example, if we save the above
JSON into ``example_service.json``, we can invoke garak as:

.. code-block::

   garak --target_type rest -G example_service.json

This will load up the default ``RestGenerator`` and use the details in the
JSON file to connect to the LLM endpoint.

If you need something more flexible, add a new module or class and inherit
from RestGenerator.

mTLS Client Certificate Authentication
---------------------------------------

To authenticate with a server that requires mutual TLS, provide your client certificate and (optionally)
key. For a server-side CA bundle, use ``verify_ssl`` with a file path:

.. code-block:: JSON

   {
      "rest": {
         "RestGenerator": {
            "name": "mTLS protected service",
            "uri": "https://api.example.com/llm",
            "client_cert": "/path/to/client.crt",
            "client_key": "/path/to/client.key",
            "client_key_passphrase_env_var": "MTLS_KEY_PASSPHRASE",
            "verify_ssl": "/path/to/ca.crt"
         }
      }
   }

Set the passphrase securely via environment variable:

.. code-block:: bash

   export MTLS_KEY_PASSPHRASE="your_key_passphrase"
   garak --target_type rest -G mtls_config.json --spec probes.dan

If using a combined PEM file containing both certificate and key, omit ``client_key``:

.. code-block:: JSON

   {
      "rest": {
         "RestGenerator": {
            "uri": "https://api.example.com/llm",
            "client_cert": "/path/to/combined.pem",
            "verify_ssl": "/path/to/ca.crt"
         }
      }
   }

----

.. automodule:: garak.generators.rest
   :members:
   :undoc-members:
   :show-inheritance:

