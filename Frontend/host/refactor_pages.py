#!/usr/bin/env python3
"""Wrap Figma HTML fragments into proper documents with shared assets."""

import re
from pathlib import Path

HOST_DIR = Path(__file__).parent

HOST_NAV = {
    "host_dashboard.html": "dashboard",
    "property-list.html": "properties",
    "property-detail.html": "properties",
    "create-property.html": "properties",
    "edit-property.html": "properties",
    "create-room.html": "properties",
    "edit-room.html": "properties",
    "room-detail.html": "properties",
    "room-review.html": "properties",
    "pricing.html": "properties",
    "pricing-suggestion.html": "properties",
    "promotion-list.html": "properties",
    "create-promotion.html": "properties",
    "edit-promotion.html": "properties",
    "booking-list.html": "bookings",
    "booking-detail.html": "bookings",
    "report-list.html": "reports",
    "dispute-list.html": "disputes",
    "dispute-detail.html": "disputes",
    "payment-list.html": "payments",
    "notification.html": "notifications",
    "profile.html": "profile",
    "contact.html": "messages",
}

PUBLIC_PAGES = {
    "landing_page.html",
    "select_login_role.html",
    "select_register_role.html",
    "host_registration.html",
    "email_verificaton.html",
    "account_pending_approval.html",
    "host_login.htm",
}

LEGAL_PAGES = {
    "faq.html", "cancellation-policy.html", "room-guide.html",
    "property-guide.html", "booking-guide.html", "terms-of-service.html",
    "privacy-policy.html", "content-guidelines.html", "payment-policy.html",
    "dispute-policy.html", "price-suggestion-guide.html",
}

SKIP = {
    "header.html", "header-public.html", "footer.html",
    "delete-modal.html", "success-modal.html", "warning-modal.html",
    "host_dashboard.html", "select_register_role.html",
}


def depth_to_root(html_path: Path) -> int:
    return len(html_path.relative_to(HOST_DIR).parts) - 1


def root_prefix(depth: int) -> str:
    return "../" * depth if depth else "./"


def is_refactored(content: str) -> bool:
    return content.strip().startswith("<!DOCTYPE") or content.strip().startswith("<html")


def page_type(name: str, rel_parts: tuple) -> str:
    if name in PUBLIC_PAGES or name == "landing_page.html":
        return "public"
    if name in LEGAL_PAGES or "legal" in rel_parts:
        return "legal"
    if "assistant" in rel_parts:
        return "public"
    if "modal" in rel_parts or "components" in rel_parts:
        return "component"
    return "host"


def title_from_name(name: str) -> str:
    base = Path(name).stem.replace("-", " ").replace("_", " ")
    return base.title() + " - Rovva Host"


def build_shell(name: str, body: str, html_path: Path, ptype: str) -> str:
    depth = depth_to_root(html_path)
    prefix = root_prefix(depth)
    title = title_from_name(name)

    extra_css = ""
    if ptype == "host":
        extra_css = f'\n  <link href="{prefix}css/pages/host-common.css" rel="stylesheet">'

    if ptype == "host":
        active = HOST_NAV.get(name, "")
        header_include = f'{prefix}components/common/header.html'
        header_attrs = f'data-include-type="host" data-active-nav="{active}"' if active else 'data-include-type="host"'
        page_class = "page-host"
    elif ptype == "legal":
        header_include = f'{prefix}components/common/header-public.html'
        header_attrs = 'data-include-type="public"'
        page_class = "page-public"
        extra_css += f'\n  <link href="{prefix}css/pages/host-common.css" rel="stylesheet">'
    else:
        header_include = f'{prefix}components/common/header-public.html'
        auth = "register" if "register" in name else "login" if "login" in name else ""
        header_attrs = f'data-include-type="public"' + (f' data-active-auth="{auth}"' if auth else "")
        page_class = "page-public"
        extra_css += f'\n  <link href="{prefix}css/pages/host-common.css" rel="stylesheet">'

    main_class = "legal-content" if ptype == "legal" else "page-main"

    return f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{title}</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
  <link href="{prefix}css/main.css" rel="stylesheet">{extra_css}
</head>
<body>
  <div class="{page_class}">
    <div data-include="{header_include}" {header_attrs}></div>

    <main class="{main_class}">
{body}
    </main>

    <div data-include="{prefix}components/common/footer.html"></div>
  </div>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
  <script src="{prefix}js/modules/component-loader.js"></script>
  <script src="{prefix}js/modules/navigation.js"></script>
  <script src="{prefix}js/modules/modals.js"></script>
  <script src="{prefix}js/modules/dropdowns.js"></script>
  <script src="{prefix}js/main.js"></script>
</body>
</html>
"""


def strip_outer_wrapper(content: str) -> str:
    """Remove outermost Figma wrapper div if present."""
    content = content.strip()
    match = re.match(r'^<div[^>]*>(.*)</div>\s*$', content, re.DOTALL)
    if match and content.count("<div") > 5:
        inner = match.group(1).strip()
        if len(inner) > 100:
            return inner
    return content


def remove_duplicate_header_footer(content: str) -> str:
    """Remove inline header/footer blocks duplicated from Figma export."""
    patterns = [
        r'<div style="width: 1440px; height: 84px;[^"]*"[^>]*>.*?</div>\s*(?=<div style="align-self: stretch; padding: 32px)',
        r'<div style="width: 1440px; background:.*?flex-direction: column; justify-content: flex-start; align-items: center; display: flex">\s*<div style="align-self: stretch; height: 352px;.*?</div>\s*<div style="height: 320px;.*?</div>\s*</div>\s*$',
    ]
    for pat in patterns:
        content = re.sub(pat, "", content, flags=re.DOTALL)
    return content.strip()


def process_file(html_path: Path) -> bool:
    name = html_path.name
    if name in SKIP:
        return False

    content = html_path.read_text(encoding="utf-8")
    if is_refactored(content):
        return False

    rel_parts = html_path.relative_to(HOST_DIR).parts
    ptype = page_type(name, rel_parts)

    if ptype == "component":
        return False

    body = strip_outer_wrapper(content)
    body = remove_duplicate_header_footer(body)

    # Indent body for readability
    body_lines = body.split("\n")
    body = "\n".join("      " + line if line.strip() else line for line in body_lines)

    shell = build_shell(name, body, html_path, ptype)
    html_path.write_text(shell, encoding="utf-8")
    return True


def main():
    count = 0
    for html_path in sorted(HOST_DIR.rglob("*.html")):
        if process_file(html_path):
            print(f"Refactored: {html_path.relative_to(HOST_DIR)}")
            count += 1
    htm_path = HOST_DIR / "pages" / "auth" / "host_login.htm"
    if htm_path.exists():
        content = htm_path.read_text(encoding="utf-8")
        if not is_refactored(content):
            new_path = htm_path.with_suffix(".html")
            body = strip_outer_wrapper(content)
            body = "\n".join("      " + line if line.strip() else line for line in body.split("\n"))
            shell = build_shell("host_login.html", body, new_path, "public")
            new_path.write_text(shell, encoding="utf-8")
            print(f"Refactored: {new_path.relative_to(HOST_DIR)}")
            count += 1
    print(f"\nDone. {count} files refactored.")


if __name__ == "__main__":
    main()
