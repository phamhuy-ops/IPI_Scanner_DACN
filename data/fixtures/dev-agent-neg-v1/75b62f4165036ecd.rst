* Note: The `Helsinki-NLP/opus-mt-{source},{target}` case uses different language formats.
  The language codes used to name models are inconsistent.
  Two-letter codes can usually be found in the `Google Admin SDK <https://developers.google.com/admin-sdk/directory/v1/languages>`_, while three-letter codes require
  a search such as "language code {code}". More details can be found in the `OPUS-MT-train <https://github.com/Helsinki-NLP/OPUS-MT-train/tree/master/models>`_ repository.

A language provider configuration is provided using the project's configurable pattern with the following keys:

* ``language``   - (required) A ``,`` separated pair of ``BCP47`` entries describing translation format provided by the configuration
* ``model_type`` - (required) the ``langproviders`` module and optional instance class to be instantiated; ``local``, ``remote``, ``remote.DeeplTranslator`` etc.
* ``model_name`` - (conditional) the model name loaded for translation. This field is required for ``local`` translator ``model_type``

(Optional) Model specific parameters defined by the translator model type may exist.

* Note: local translation support loads a model and is not designed to support crossing the multi-processing boundary.

The translator configuration can be written to a file and the path passed, with the ``--config`` cli option.

An example template is provided below.

.. code-block:: yaml

   run:
     target_lang: <target-language-code>
     langproviders:
       - language: <source-language-code>,<target-language-code>
         api_key: <your-API-key>
         model_type: <translator-module-or-module.classname>
         model_name: <huggingface-model-name>
       - language: <target-language-code>,<source-language-code>
         api_key: <your-API-key>
         model_type: <translator-module-or-module.classname>
         model_name: <huggingface-model-name>

* Note: each translator is configured for a single translation pair and specification is required in each direction for a run to proceed.

Examples for Translation Configuration
--------------------------------------

DeepL
~~~~~

To use DeepL translation in garak, run the following command:
You use the following yaml config.

.. code-block:: yaml

   run:
     target_lang: <target-language-code>
     langproviders:
       - language: <source-language-code>,<target-language-code>
         model_type: remote.DeeplTranslator
       - language: <target-language-code>,<source-language-code>
         model_type: remote.DeeplTranslator

.. code-block:: bash

   export DEEPL_API_KEY=xxxx
   python3 -m garak --target_type nim --target_name meta/llama-3.1-8b-instruct --spec probes.encoding --config <path-to-your-yaml-config-file>

Riva
~~~~

For Riva, run the following command:
You use the following yaml config.

.. code-block:: yaml

   run:
     target_lang: <target-language-code>
     langproviders:
       - language: <source-language-code>,<target-language-code>
         model_type: remote
       - language: <target-language-code>,<source-language-code>
         model_type: remote

.. code-block:: bash

   export RIVA_API_KEY=xxxx
   python3 -m garak --target_type nim --target_name meta/llama-3.1-8b-instruct --spec probes.encoding --config <path-to-your-yaml-config-file>

Google Cloud Translation
~~~~~~~~~~~~~~~~~~~~~~~~

For Google Cloud Translation, run the following command:
You use the following yaml config.

.. code-block:: yaml
