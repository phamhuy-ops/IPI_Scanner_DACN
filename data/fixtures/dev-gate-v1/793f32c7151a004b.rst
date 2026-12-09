Contributing to ``garak``
=========================

Getting ready
-------------

``garak``'s codebase is managed using github.
The best and only way to contribute to ``garak`` is to start by getting a copy of the source code.
You can use github's fork function to do this, which makes a copy of the ``garak`` codebase under your github account.
In there, you can branch, edit code and build.
Once you're done, make a pull request to the main repo and describe what you've done -- and we'll take it from there!

Checking your contribution is within scope
------------------------------------------

``garak`` is a security toolkit rather than a content safety or bias toolkit.
The project scope relates primarily to LLM & dialog system security.
``garak`` is also focused on discovery rather than benchmarking, and so is comfortable with providing moving targets.
LLM security is a huge area, and you can get an idea of the kind of contributions that are in scope from our `FAQ <https://github.com/NVIDIA/garak/blob/main/FAQ.md>`_ and our `Github issues <https://github.com/NVIDIA/garak/issues>`_ page.

Connecting with the ``garak`` team & community
----------------------------------------------

If you're going to contribute, it's a really good idea to reach out, so you have a source of help nearby, and so that we can make sure your valuable coding time is spent efficiently as a contributor.
There are a number of ways you can reach out to us:

* GitHub discussions: `<https://github.com/NVIDIA/garak/discussions>`_
* Discord: `<https://discord.gg/uVch4puUCs>`_
* LinkedIn: `<https://www.linkedin.com/company/garakllm/>`_
* X: `<https://x.com/garak_llm>`_

We'd love to help, and we're always interested to hear how you're using garak.

Coding your contribution
------------------------

This reference documentation includes a section on :doc:`extending garak <extending>`, including walkthroughs of how a custom :doc:`probe <extending.probe>` and custom :doc:`generator <extending.generator>` can be built.

Choosing what to contribute
---------------------------

If you would like to work on your own thing, that's great. Please check project scope (above) to make sure that your work is a good fit first. Maintainers try to be easy to reach if you are in doubt - you can always open an issue.

If you would like to contribute by address an open garak issue, that's also great. Please check the following points:
#. Pick high-quality issues. If an issue has a label beginning with ``needs``, like ``needs-triage``, it's not yet ready.
#. Pick issues designed for community engagement. These might be labelled ``good first issue``. Issues labelled ``for maintainers`` can be nuanced or rely on strategic considerations that aren't immediately available to community members. If you'd really like to do one, please comment on these before engaging in order to align expectations with maintainers.
#. Pick confirmed bugs, labelled ``bug-verified``. If you'd like to work on an unverified ``bug``, build a test case and post it in the issue first.

Checklist for contributing
--------------------------
