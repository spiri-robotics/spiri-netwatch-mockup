#!/usr/bin/env python3
"""Make a classic-script copy of the OpenBridge bundle, so index.html works when opened as a file.

Browsers refuse ES modules from file:// URLs. The bundle imports nothing and uses no import.meta, so wrapping it in a
strict function and dropping its final export block gives the same custom elements from a plain <script>.
The original bundle is left untouched.
"""
import pathlib, re
here = pathlib.Path(__file__).parent
src = (here / "openbridge-webcomponents.bundle.js").read_text()
assert "import.meta" not in src and not re.search(r"^import ", src, re.M), "the bundle now imports something"
body, n = re.subn(r"\nexport \{[^}]*\};\s*(//# sourceMappingURL=\S+\s*)?$", "\n", src)
assert n == 1, "could not find the bundle's export block"
(here / "openbridge-webcomponents.classic.js").write_text('(function () {\n"use strict";\n' + body + "\n})();\n")
