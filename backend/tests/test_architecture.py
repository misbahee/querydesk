"""Architecture boundary checks enforced via static AST inspection."""

import ast
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent.parent / "app"


def _imported_top_level_modules(path: Path) -> set[str]:
    """Return top-level package names imported anywhere in a Python module."""
    tree = ast.parse(path.read_text(encoding="utf-8"), filename=str(path))
    modules: set[str] = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                modules.add(alias.name.split(".", 1)[0])
        elif isinstance(node, ast.ImportFrom) and node.module:
            modules.add(node.module.split(".", 1)[0])
    return modules


def test_services_do_not_import_fastapi_or_sqlalchemy() -> None:
    """Services must stay transport- and ORM-agnostic (no fastapi or sqlalchemy imports)."""
    forbidden = {"fastapi", "sqlalchemy"}
    violations: list[str] = []
    for path in sorted(APP_DIR.glob("*/service.py")):
        hits = sorted(_imported_top_level_modules(path) & forbidden)
        if hits:
            violations.append(f"{path.relative_to(APP_DIR.parent)}: {', '.join(hits)}")
    assert not violations, "Forbidden imports in service layer:\n" + "\n".join(violations)


def test_routers_do_not_import_sqlalchemy() -> None:
    """Routers must delegate data access to services/UoW rather than importing sqlalchemy."""
    violations: list[str] = []
    for path in sorted(APP_DIR.glob("*/router.py")):
        if "sqlalchemy" in _imported_top_level_modules(path):
            violations.append(str(path.relative_to(APP_DIR.parent)))
    assert not violations, "Forbidden sqlalchemy imports in routers:\n" + "\n".join(violations)
