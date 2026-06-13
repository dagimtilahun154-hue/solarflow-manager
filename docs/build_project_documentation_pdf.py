from __future__ import annotations

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    LongTable,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "SolarPump_Project_Documentation.pdf"

BLUE = colors.HexColor("#2E74B5")
DARK_BLUE = colors.HexColor("#1F4D78")
INK = colors.HexColor("#122030")
MUTED = colors.HexColor("#59616E")
BORDER = colors.HexColor("#D7DBE2")
FILL = colors.HexColor("#F2F4F7")
BLUE_FILL = colors.HexColor("#E8EEF5")
WARNING_FILL = colors.HexColor("#FFFAEB")
RISK_FILL = colors.HexColor("#FFF2F2")
SUCCESS_FILL = colors.HexColor("#ECFDF3")


styles = getSampleStyleSheet()
styles.add(
    ParagraphStyle(
        name="CoverTitle",
        parent=styles["Title"],
        fontName="Helvetica-Bold",
        fontSize=28,
        leading=34,
        textColor=INK,
        spaceAfter=8,
        alignment=TA_LEFT,
    )
)
styles.add(
    ParagraphStyle(
        name="CoverSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=15,
        leading=20,
        textColor=MUTED,
        spaceAfter=20,
    )
)
styles.add(
    ParagraphStyle(
        name="H1Custom",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=16,
        leading=20,
        textColor=BLUE,
        spaceBefore=16,
        spaceAfter=8,
        keepWithNext=True,
    )
)
styles.add(
    ParagraphStyle(
        name="H2Custom",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=13,
        leading=16,
        textColor=BLUE,
        spaceBefore=11,
        spaceAfter=6,
        keepWithNext=True,
    )
)
styles.add(
    ParagraphStyle(
        name="H3Custom",
        parent=styles["Heading3"],
        fontName="Helvetica-Bold",
        fontSize=11.5,
        leading=14,
        textColor=DARK_BLUE,
        spaceBefore=8,
        spaceAfter=4,
        keepWithNext=True,
    )
)
styles.add(
    ParagraphStyle(
        name="BodyCustom",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=9.7,
        leading=12.5,
        textColor=INK,
        spaceAfter=6,
    )
)
styles.add(
    ParagraphStyle(
        name="Small",
        parent=styles["BodyText"],
        fontName="Helvetica",
        fontSize=7.2,
        leading=9,
        textColor=INK,
    )
)
styles.add(
    ParagraphStyle(
        name="SmallBold",
        parent=styles["Small"],
        fontName="Helvetica-Bold",
        textColor=DARK_BLUE,
    )
)
styles.add(
    ParagraphStyle(
        name="BulletCustom",
        parent=styles["BodyCustom"],
        leftIndent=14,
        firstLineIndent=-8,
        bulletIndent=0,
        spaceAfter=3,
    )
)


def P(text: str, style="BodyCustom") -> Paragraph:
    return Paragraph(escape(text), styles[style])


def escape(text: str) -> str:
    return (
        str(text)
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("\n", "<br/>")
    )


def bullet(text: str) -> Paragraph:
    return Paragraph(f"&bull; {escape(text)}", styles["BulletCustom"])


def h1(text: str) -> Paragraph:
    return P(text, "H1Custom")


def h2(text: str) -> Paragraph:
    return P(text, "H2Custom")


def h3(text: str) -> Paragraph:
    return P(text, "H3Custom")


def table(data, col_widths, font_size=7.2, header_fill=BLUE_FILL):
    converted = []
    for r, row in enumerate(data):
        converted_row = []
        for cell in row:
            converted_row.append(P(cell, "SmallBold" if r == 0 else "Small"))
        converted.append(converted_row)
    t = LongTable(converted, colWidths=col_widths, repeatRows=1, hAlign="LEFT")
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), header_fill),
                ("TEXTCOLOR", (0, 0), (-1, 0), DARK_BLUE),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("GRID", (0, 0), (-1, -1), 0.35, BORDER),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("FONTSIZE", (0, 0), (-1, -1), font_size),
            ]
        )
    )
    return t


def kv_table(rows, col_widths=(1.65 * inch, 4.85 * inch), header=None):
    data = []
    if header:
        data.append([header, ""])
    for k, v in rows:
        data.append([k, v])
    converted = []
    for r, row in enumerate(data):
        converted.append([P(row[0], "SmallBold"), P(row[1], "Small")])
    t = Table(converted, colWidths=list(col_widths), hAlign="LEFT")
    commands = [
        ("GRID", (0, 0), (-1, -1), 0.35, BORDER),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("BACKGROUND", (0, 0), (0, -1), FILL),
    ]
    if header:
        commands.extend(
            [
                ("SPAN", (0, 0), (1, 0)),
                ("BACKGROUND", (0, 0), (1, 0), BLUE_FILL),
            ]
        )
    t.setStyle(TableStyle(commands))
    return t


def callout(title, body, fill=FILL):
    t = Table([[P(title, "SmallBold"), P(body, "Small")]], colWidths=[1.45 * inch, 5.05 * inch], hAlign="LEFT")
    t.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), fill),
                ("GRID", (0, 0), (-1, -1), 0.35, BORDER),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 7),
                ("RIGHTPADDING", (0, 0), (-1, -1), 7),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    return t


def header_footer(canvas, doc):
    canvas.saveState()
    width, height = LETTER
    canvas.setFont("Helvetica-Bold", 8)
    canvas.setFillColor(MUTED)
    canvas.drawString(doc.leftMargin, height - 0.55 * inch, "SolarPump Project Documentation")
    canvas.setStrokeColor(BORDER)
    canvas.line(doc.leftMargin, height - 0.62 * inch, width - doc.rightMargin, height - 0.62 * inch)
    canvas.setFont("Helvetica", 8)
    canvas.drawRightString(width - doc.rightMargin, 0.55 * inch, f"Page {canvas.getPageNumber()}")
    canvas.restoreState()


FEATURE_ROWS = [
    ("Login", "Unauthenticated", "Demo account sign-in, loading state, toast feedback.", "Client-side only, hardcoded users."),
    ("Dashboard", "/", "Sales, products, customers, profit, VAT, charts, low stock, field work, recent transactions.", "Mock/in-memory data."),
    ("Point of Sale", "/pos", "Customer details, manual products, model package loading, VAT, invoice print, sale posting.", "Model package items do not decrement real inventory."),
    ("Inventory", "/inventory", "Search/filter products, stock badges, add/edit/delete products, security gate for edit/delete.", "No persistence; add product is not security gated."),
    ("Pump Products", "/pumps", "Pump categories and model cards with specs and detail navigation.", "Placeholder imagery; one category populated."),
    ("Pump Detail", "/pumps/:id", "Specs, performance table, equipment list, local edit modes, sell model link.", "Edits are not persisted to shared data."),
    ("Field Work", "/fieldwork", "Jobs, workers, dates, equipment, ratings, payments, overdue alerts, return forms.", "No backend, no inventory linkage."),
    ("Finance", "/finance", "Cost/expense approvals, add expense request, budgets.", "Standalone local state only."),
    ("Reports", "/reports", "Sales, inventory, VAT, field work tabs, charts, print.", "No export except browser print."),
    ("VAT History", "/vat", "VAT totals, monthly breakdown, transaction details.", "Likely double-counts VAT in total column."),
    ("Payroll", "Not routed", "Two similar payroll pages exist.", "Duplicate and unreachable."),
]


def build_story():
    story = []
    story.append(Spacer(1, 0.45 * inch))
    story.append(P("SolarPump Management System", "CoverTitle"))
    story.append(P("Project Documentation and Implementation Reference", "CoverSubtitle"))
    story.append(Spacer(1, 0.08 * inch))
    story.append(callout("Document purpose", "Professional documentation for the current project, including architecture, features, setup, data model, database plan, requirements, unfinished work, risks, and roadmap."))
    story.append(Spacer(1, 0.18 * inch))
    story.append(
        kv_table(
            [
                ("Project path", str(ROOT)),
                ("Application type", "Client-side Vite React SPA"),
                ("Primary domain", "Solar pump sales, inventory, field work, VAT, finance, payroll, and reporting"),
                ("Documentation date", "2026-06-13"),
                ("Prepared from", "Local source review plus build, lint, and test checks"),
                ("Current status", "Working prototype with mock data and demo authentication"),
            ]
        )
    )
    story.append(PageBreak())

    story.append(h1("Contents"))
    story.append(
        table(
            [["Section", "Topic"]]
            + [
                ("1", "Executive Summary"),
                ("2", "Project Identity and Scope"),
                ("3", "Technology Stack"),
                ("4", "Repository Structure"),
                ("5", "Architecture"),
                ("6", "Setup and Commands"),
                ("7", "Authentication and Access"),
                ("8", "Feature Reference"),
                ("9", "Data Model and Mock Data"),
                ("10", "Database and Persistence Plan"),
                ("11", "Business Rules"),
                ("12", "UI and Design System"),
                ("13", "Quality Status"),
                ("14", "Known Issues and Risks"),
                ("15", "Unfinished Work"),
                ("16", "Requirements"),
                ("17", "Roadmap and Maintenance"),
                ("18", "Appendices"),
            ],
            [0.8 * inch, 5.7 * inch],
            font_size=8.5,
        )
    )

    story.append(h1("1. Executive Summary"))
    story.append(P("SolarPump Management System is a Vite, React, and TypeScript single-page application for managing a solar pump business. It covers dashboard metrics, point of sale, inventory, pump package cataloging, field work tracking, finance requests, VAT history, payroll drafts, and reports."))
    story.append(P("The application is currently a polished prototype or internal demo. The production build succeeds and main workflows are visible in the UI, but core business data is mock or in-memory client state, authentication is hardcoded, and production controls are unfinished."))
    story.append(callout("Current assessment", "Ready for local demonstration and iterative development. Not ready for production business use until persistence, real authentication, authorization enforcement, accounting validation, and test coverage are added.", WARNING_FILL))
    story.append(
        table(
            [["Area", "Status", "Evidence"]]
            + [
                ("Build", "Pass", "npm run build completed successfully."),
                ("Tests", "Pass, minimal", "npm run test passed 1 placeholder test after sandbox escalation."),
                ("Lint", "Fail", "Three lint errors plus warnings."),
                ("Data persistence", "Missing", "StoreContext keeps products, sales, and field work in memory."),
                ("Authentication", "Demo only", "Hardcoded users and passwords in AuthContext."),
                ("Authorization", "Not enforced", "canAccess exists but routes/sidebar do not use it."),
                ("Repository status", "No Git metadata", "The checked folder is not a Git repository."),
            ],
            [1.15 * inch, 1.15 * inch, 4.2 * inch],
        )
    )

    story.append(h1("2. Project Identity and Scope"))
    story.append(
        kv_table(
            [
                ("Package name", "vite_react_shadcn_ts"),
                ("Visible brand", "SolarPump"),
                ("Currency", "ETB"),
                ("VAT rate", "15 percent"),
                ("Primary users", "Manager, finance officer, store keeper, field work controller"),
            ],
            header="Project facts",
        )
    )
    story.extend([h2("Business Scope")] + [bullet(x) for x in [
        "Solar pump product and package sales through POS.",
        "Inventory tracking for pump controllers, solar panels, fittings, valves, accessories, and pipes.",
        "Pump model catalog with equipment bills of material and performance data.",
        "Field work job tracking, assigned workers, equipment usage, return forms, and overdue jobs.",
        "Sales, profit, VAT, inventory, field work, and equipment reporting.",
        "Basic finance request and budget prototype.",
    ]])

    story.append(h1("3. Technology Stack"))
    story.append(
        table(
            [["Layer", "Technology", "Current Use"]]
            + [
                ("Runtime/build", "Vite 5, TypeScript 5, React 18", "Local dev server and production SPA build."),
                ("Routing", "react-router-dom 6", "BrowserRouter route table in App.tsx."),
                ("State", "React Context and useState", "AuthContext and StoreContext hold runtime state."),
                ("UI", "shadcn/ui, Radix UI, lucide-react", "Generated UI primitives and icons."),
                ("Styling", "Tailwind CSS", "Theme tokens in src/index.css and tailwind.config.ts."),
                ("Charts", "Recharts", "Dashboard and reports charts."),
                ("Testing", "Vitest, Testing Library, jsdom", "Configured, but only placeholder test exists."),
            ],
            [1.2 * inch, 1.9 * inch, 3.4 * inch],
        )
    )
    story.append(
        table(
            [["Command", "Purpose", "Observed Status"]]
            + [
                ("npm run dev", "Start Vite dev server on configured port 8080.", "Not run for docs."),
                ("npm run build", "Create production static build under dist/.", "Pass."),
                ("npm run lint", "Run ESLint.", "Fail."),
                ("npm run test", "Run Vitest.", "Pass, placeholder only."),
                ("npm run preview", "Serve built output.", "Not run."),
            ],
            [1.35 * inch, 3.15 * inch, 2.0 * inch],
        )
    )

    story.append(h1("4. Repository Structure"))
    story.append(
        table(
            [["Path", "Purpose"]]
            + [
                ("src/App.tsx", "Providers, authentication wrapper, and route table."),
                ("src/main.tsx", "React root and global CSS import."),
                ("src/context/AuthContext.tsx", "Demo users, sessionStorage login, security code, intended permissions."),
                ("src/context/StoreContext.tsx", "In-memory products, sales, field work, and mutation helpers."),
                ("src/lib/data.ts", "Product/customer/sale types, categories, products, mock sales, VAT rate."),
                ("src/lib/pump-data.ts", "Pump categories, models, performance data, equipment lists."),
                ("src/lib/fieldwork-data.ts", "Field work, workers, return forms, mock field work."),
                ("src/pages", "Feature pages."),
                ("src/components", "Layout, sidebar, nav, security dialog, invoice, UI components."),
                ("vite.config.ts", "React SWC plugin, Lovable tagger, @ alias, server port 8080."),
                ("tailwind.config.ts", "Theme extension and Tailwind content paths."),
            ],
            [2.25 * inch, 4.25 * inch],
        )
    )

    story.append(h1("5. Architecture"))
    story.append(
        table(
            [["Stage", "Component", "Responsibility"]]
            + [
                ("1", "main.tsx", "Mounts React into #root."),
                ("2", "App.tsx", "Configures QueryClientProvider, TooltipProvider, Toasters, and AuthProvider."),
                ("3", "AuthenticatedApp", "Shows LoginPage when unauthenticated; otherwise loads StoreProvider, BrowserRouter, AppLayout, and Routes."),
                ("4", "StoreProvider", "Initializes mock products, sales, and field work; exposes mutation helpers."),
                ("5", "Routes", "Maps paths to pages."),
                ("6", "AppLayout/AppSidebar", "Provides persistent sidebar and content frame."),
            ],
            [0.55 * inch, 1.8 * inch, 4.15 * inch],
        )
    )
    story.append(
        table(
            [["Route", "Page", "Status"]]
            + [
                ("/", "Dashboard", "Active"),
                ("/pos", "POSPage", "Active"),
                ("/inventory", "InventoryPage", "Active"),
                ("/reports", "ReportsPage", "Active"),
                ("/vat", "VATPage", "Active"),
                ("/pumps", "PumpProductsPage", "Active"),
                ("/pumps/:id", "PumpDetailPage", "Active"),
                ("/fieldwork", "FieldWorkPage", "Active"),
                ("/finance", "FinancePage", "Active, but filename casing mismatch"),
                ("/payroll", "PayrollPage", "Not routed"),
                ("*", "NotFound", "Fallback"),
            ],
            [1.1 * inch, 1.75 * inch, 3.65 * inch],
        )
    )

    story.append(h1("6. Setup and Commands"))
    story.extend([bullet(x) for x in ["Install Node.js and npm.", "Run npm install in the project folder.", "Run npm run dev and open the Vite URL on port 8080.", "Use demo accounts from the Login section.", "Run npm run build, npm run lint, and npm run test before release."]])

    story.append(h1("7. Authentication and Access"))
    story.append(P("Authentication is client-only. AuthContext stores hardcoded demo users and saves the current user in sessionStorage under solar_user. The admin security code is also hardcoded as admin123."))
    story.append(
        table(
            [["Username", "Password", "Role", "Display Name"]]
            + [
                ("manager", "123", "manager", "Main Manager"),
                ("finance", "123", "finance", "Finance Officer"),
                ("store", "123", "storekeeper", "Store Keeper"),
                ("field", "123", "fieldwork", "Field Work Controller"),
            ],
            [1.25 * inch, 1.0 * inch, 1.35 * inch, 2.9 * inch],
        )
    )
    story.append(callout("Important gap", "The permission map is not enforced by route guards or sidebar filtering. Once logged in, a user can reach all routed pages.", RISK_FILL))

    story.append(h1("8. Feature Reference"))
    story.append(table([["Feature", "Route", "Capabilities", "Limitations"]] + FEATURE_ROWS, [0.9 * inch, 0.9 * inch, 2.9 * inch, 1.8 * inch], font_size=6.7))

    story.append(h1("9. Data Model and Mock Data"))
    story.append(
        table(
            [["Type", "Source", "Key Fields"]]
            + [
                ("Customer", "src/lib/data.ts", "id, name, phone, location"),
                ("Product", "src/lib/data.ts", "id, name, category, quantity, costPrice, sellPrice, unit, image"),
                ("SaleItem", "src/lib/data.ts", "productId, productName, quantity, price, cost"),
                ("Sale", "src/lib/data.ts", "id, date, customer, items, totalSell, totalCost, profit, vatIncluded, vatAmount, netAmount"),
                ("EquipmentItem", "src/lib/pump-data.ts", "productId, name, quantity, unit, price"),
                ("PumpModel", "src/lib/pump-data.ts", "id, model, power, voltage, description, performanceData, equipment"),
                ("FieldWork", "src/lib/fieldwork-data.ts", "id, startDate, endDate, workers, pumpModel, location, status, equipment, notes, returnForms"),
                ("ReturnForm", "src/lib/fieldwork-data.ts", "id, fieldWorkId, workerName, date, returnedMaterials, comments, status"),
                ("FinanceItem", "src/pages/financepage.tsx", "id, title, source, amount, status"),
            ],
            [1.35 * inch, 1.75 * inch, 3.4 * inch],
        )
    )
    story.append(
        table(
            [["Dataset", "Source", "Contents"]]
            + [
                ("initialProducts", "src/lib/data.ts", "32 products across 8 categories."),
                ("mockSales", "src/lib/data.ts", "3 sales in March 2026."),
                ("pumpCategories", "src/lib/pump-data.ts", "1 category, 7 AC/DC solar pump models."),
                ("mockFieldWork", "src/lib/fieldwork-data.ts", "2 field work records."),
                ("Finance page state", "src/pages/financepage.tsx", "Cost requests, expense requests, and budget text fields."),
            ],
            [1.35 * inch, 1.85 * inch, 3.3 * inch],
        )
    )

    story.append(h1("10. Database and Persistence Plan"))
    story.append(callout("Current database status", "There is no implemented database, ORM, migrations, API routes, server code, or durable client storage. All business state is seeded from TypeScript mock arrays and held in memory.", WARNING_FILL))
    story.append(P("For production, use a relational database. PostgreSQL is the recommended default because sales, inventory, field work, finance, VAT, payroll, and audit records need relationships, constraints, indexes, and transaction-safe updates. Supabase/Postgres is a practical hosted option. SQLite is suitable only for an offline single-machine version."))
    story.append(h2("Core Schema Proposal"))
    schema_rows = [
        ("roles", "Defines app roles.", "id, name, description"),
        ("users", "Real user accounts.", "id, role_id, name, email/username, password_hash or auth_provider_id, status"),
        ("permissions", "Permission catalog.", "id, key, description"),
        ("role_permissions", "Role-permission map.", "role_id, permission_id"),
        ("product_categories", "Inventory categories.", "id, name, sort_order, active"),
        ("products", "Inventory items.", "id, category_id, sku, name, unit, cost_price, sell_price, quantity_on_hand, reorder_level, image_url"),
        ("customers", "Customer master records.", "id, name, phone, location, notes"),
        ("sales", "Invoice/sale header.", "id, invoice_no, sale_date, customer_id, user_id, subtotal, total_cost, profit, vat_amount, net_amount, total_amount, status"),
        ("sale_items", "Sale lines.", "id, sale_id, product_id, product_name_snapshot, quantity, unit_price, unit_cost, line_total"),
        ("inventory_movements", "Stock audit trail.", "id, product_id, movement_type, quantity, source_type, source_id, previous_quantity, new_quantity, user_id"),
        ("pump_categories", "Pump catalog categories.", "id, name, description, icon, active"),
        ("pump_models", "Pump models.", "id, category_id, model, power, voltage, description, image_url"),
        ("pump_performance_points", "Head/flow points.", "id, pump_model_id, head, flow, sort_order"),
        ("pump_model_equipment", "Pump bill of materials.", "id, pump_model_id, product_id, name_snapshot, quantity, unit, price"),
        ("field_work_jobs", "Installation/service jobs.", "id, start_date, end_date, pump_model_id, location, status, notes, created_by"),
        ("field_work_workers", "Workers assigned to jobs.", "id, field_work_id, worker_id, behavior_rating, per_diem, payment"),
        ("field_work_equipment", "Job equipment usage.", "id, field_work_id, product_id, quantity_taken, quantity_returned, quantity_used, unit"),
        ("return_forms", "Return form header.", "id, field_work_id, worker_id, date, comments, other_notes, status"),
        ("return_form_items", "Returned materials.", "id, return_form_id, product_id, quantity, condition"),
        ("finance_requests", "Cost/expense approvals.", "id, request_type, title, source, source_id, amount, status, requested_by, approved_by"),
        ("budgets", "Budget periods.", "id, period_type, period_start, period_end, amount"),
        ("workers", "Personnel master.", "id, name, role_title, phone, status"),
        ("payroll_entries", "Payroll records.", "id, worker_id, period_start, period_end, salary, bonus, deductions, status"),
        ("vat_periods", "VAT reporting periods.", "id, period_start, period_end, total_sales, vat_collected, vat_payable, status"),
        ("accounting_connections", "Peachtree company connection records.", "id, source_system, company_name, company_path, version, status"),
        ("accounting_connector_devices", "Registered finance-PC connector devices.", "id, connection_id, device_name, token_hash, active_lease_until, last_seen_at"),
        ("accounting_sync_runs", "Peachtree import run history.", "id, connection_id, connector_device_id, started_at, finished_at, status, row counts"),
        ("accounting_accounts", "Imported Peachtree chart of accounts.", "id, connection_id, source_record_id, account_no, name, type, balance"),
        ("accounting_customers", "Imported Peachtree AR customers.", "id, connection_id, source_record_id, name, phone, balance"),
        ("accounting_vendors", "Imported Peachtree AP vendors.", "id, connection_id, source_record_id, name, phone, balance"),
        ("accounting_invoices", "Imported Peachtree invoices and bills.", "id, connection_id, source_record_id, invoice_no, invoice_date, amount, balance, status"),
        ("accounting_payments", "Imported Peachtree receipts and payments.", "id, connection_id, source_record_id, payment_date, party_id, amount, reference_no"),
        ("accounting_journal_entries", "Imported Peachtree GL activity.", "id, connection_id, source_record_id, entry_date, account_id, debit, credit, memo"),
        ("accounting_balances", "Imported Peachtree period balances.", "id, connection_id, account_id, period_start, period_end, balance"),
        ("accounting_sync_exceptions", "Rows that need finance review.", "id, sync_run_id, source_table, source_record_id, severity, message, raw_payload"),
        ("audit_logs", "Sensitive action history.", "id, user_id, action, entity_type, entity_id, before_json, after_json, created_at"),
    ]
    story.append(table([["Table", "Purpose", "Key Columns"]] + schema_rows, [1.45 * inch, 1.75 * inch, 3.3 * inch], font_size=6.2))
    story.append(h2("Database Rules and Constraints"))
    story.extend([bullet(x) for x in [
        "Post sale, sale_items, inventory decrement, and inventory_movements in one database transaction.",
        "Store cost snapshots on sale_items so historical profit does not change when product cost changes.",
        "Use decimal/numeric money columns, not floating point.",
        "Enforce non-negative stock unless a backorder policy is approved.",
        "Keep product/customer name snapshots on invoice lines.",
        "Audit product edits/deletes, sale posting, finance approvals, field work deletion/completion, payroll changes, and VAT period closing.",
        "Index sale_date, customer_id, product_id, field_work status/end_date, finance status, and VAT period ranges.",
    ]])
    story.append(h2("Backend and API Requirements"))
    story.append(table([["API Area", "Required Behaviors"]] + [
        ("Auth/session", "Login/logout/session refresh or managed provider; role and permission claims."),
        ("Products", "List/search/filter, create, update, soft-delete, stock adjustment, category management, image upload."),
        ("Sales/POS", "Quote totals, validate stock, post sale transaction, print invoice payload, void/adjust sale."),
        ("Pump catalog", "CRUD categories, models, performance data, and package equipment linked to products."),
        ("Field work", "Jobs, workers, equipment, return forms, review/approval."),
        ("Finance", "Requests, approve/reject, source linking, budgets, approval history."),
        ("Payroll", "Workers, salary periods, payment status."),
        ("VAT", "Transaction list, period summaries, close/reopen period."),
        ("Reports", "Server-side aggregates and CSV/PDF exports."),
        ("Audit", "Query audit logs by entity, user, action, and date range."),
        ("Peachtree connector", "Register/revoke connector devices, heartbeat active finance PCs, start sync, receive read-only import batches, expose sync logs and exceptions."),
    ], [1.4 * inch, 5.1 * inch], font_size=7.2))
    story.append(h2("Peachtree Accounting Integration"))
    story.append(callout("Planned integration", "The ERP should import accounting data from Peachtree Quantum 2010/2011 in read-only mode through a Windows finance-PC desktop connector. Finance controls connector and sync. Admin and manager can view all imported accounting data.", WARNING_FILL))
    story.append(table([["Integration Area", "Decision"]] + [
        ("Source system", "Peachtree Quantum 2010/2011."),
        ("Sync direction", "Read-only import from Peachtree into the ERP. The ERP must not write back to Peachtree in v1."),
        ("Connector location", "A registered Windows desktop connector running on an authorized finance PC with access to the Peachtree company data."),
        ("Timing", "Near real-time polling every 1-5 minutes, plus Sync Now for authorized finance users."),
        ("Imported scope", "GL plus AR/AP: chart of accounts, customers, vendors, invoices, receipts/payments, journal entries, and period balances."),
        ("Duplicate protection", "Only one active connector lease per Peachtree company; repeated batches deduplicate by source_record_id and checksum."),
        ("Failure handling", "Failed or unmapped rows are stored in accounting_sync_exceptions for finance review instead of being dropped."),
    ], [1.55 * inch, 4.95 * inch], font_size=6.8))
    story.append(table([["Role", "Peachtree Accounting Access"]] + [
        ("Finance", "Configure connector, run Sync Now, pause/resume sync, view detailed imported records, and resolve sync exceptions."),
        ("Manager", "Admin and manager can view all imported accounting data, including dashboards, balances, invoices, payments, GL summaries, and AR/AP."),
        ("Admin", "Admin and manager can view all imported accounting data. Admin can also manage permissions, revoke connector devices, and view audit logs."),
        ("Storekeeper", "No Peachtree accounting access unless explicitly granted later."),
        ("Fieldwork", "No Peachtree accounting access unless explicitly granted later."),
    ], [1.15 * inch, 5.35 * inch], font_size=6.8))
    story.append(h3("Peachtree Connector APIs"))
    story.append(table([["Endpoint", "Purpose"]] + [
        ("POST /api/accounting/connectors/register", "Register a finance-PC connector device and issue a one-time device token."),
        ("POST /api/accounting/connectors/heartbeat", "Report connector status, Peachtree version, company path, and active lease health."),
        ("POST /api/accounting/sync-runs/start", "Start a manual or scheduled read-only Peachtree import run."),
        ("POST /api/accounting/import-batch", "Upload normalized imported accounts, AR/AP records, GL entries, balances, and exception rows."),
        ("GET /api/accounting/dashboard", "Return manager/admin/finance accounting dashboards and balances."),
        ("GET /api/accounting/sync-runs", "List sync run history, row counts, durations, failures, and connector device names."),
        ("GET /api/accounting/exceptions", "List unresolved import exceptions for finance resolution."),
    ], [2.35 * inch, 4.15 * inch], font_size=6.8))

    story.append(h1("11. Business Rules"))
    story.append(table([["Rule Area", "Current Behavior", "Notes"]] + [
        ("Currency", "formatCurrency returns two decimals plus ETB.", "No locale-aware formatting."),
        ("VAT", "VAT_RATE is 0.15. POS computes VAT as totalSell - totalSell / 1.15.", "Implies prices are VAT-inclusive."),
        ("Profit", "profit = totalSell - totalCost.", "Model package cost is estimated as 70 percent of price."),
        ("Inventory decrement", "addSale subtracts quantities by productId.", "Synthetic model IDs do not match products."),
        ("Low stock", "Dashboard <=2; Inventory <5.", "Thresholds differ."),
        ("Overdue field work", "In-progress and today is after endDate.", "date-fns isAfter."),
    ], [1.25 * inch, 3.15 * inch, 2.1 * inch], font_size=7.1))

    story.append(h1("12. UI and Design System"))
    story.extend([bullet(x) for x in [
        "Persistent left sidebar with icon navigation and top header.",
        "shadcn/ui components for buttons, cards, tables, dialogs, tabs, selects, popovers, calendars, toasts, and sidebar primitives.",
        "Tailwind theme variables define background, primary orange, accent, destructive, success, warning, info, and dark sidebar colors.",
        "Inter and Space Grotesk are loaded from Google Fonts.",
        "Dashboard stat cards use gradient utility classes in src/index.css.",
        "index.html still contains Lovable metadata and TODO comments, which should be replaced before deployment.",
    ]])

    story.append(h1("13. Quality Status"))
    story.append(table([["Check", "Result", "Details"]] + [
        ("npm run build", "Pass", "Vite built successfully. Main JS chunk warning: about 988.52 kB minified."),
        ("npm run test", "Pass", "1 placeholder test passed."),
        ("npm run lint", "Fail", "Errors in command.tsx, textarea.tsx, and tailwind.config.ts."),
        ("Git status", "Unavailable", "Folder is not a Git repository."),
        ("Manual browser QA", "Not performed", "Documentation task used static review and command checks."),
    ], [1.25 * inch, 1.0 * inch, 4.25 * inch]))

    story.append(h1("14. Known Issues and Risks"))
    story.append(table([["Priority", "Issue", "Impact", "Recommended Fix"]] + [
        ("P0", "Role permissions are not enforced.", "Users can access all routed pages.", "Add protected routes and sidebar filtering."),
        ("P0", "Hardcoded credentials/security code.", "No real security.", "Move auth to backend/provider."),
        ("P0", "No durable data storage.", "Data resets on refresh.", "Add database and API layer."),
        ("P1", "FinancePage casing mismatch.", "May fail on Linux.", "Rename file or import consistently."),
        ("P1", "VAT total likely double-counts.", "Tax reports can overstate totals.", "Define VAT policy and fix VATPage."),
        ("P1", "Model sales do not decrement inventory.", "Stock becomes inaccurate.", "Link equipment to product IDs."),
        ("P1", "Payroll is duplicate/unrouted.", "Feature is unfinished.", "Consolidate and route or remove."),
        ("P2", "Mixed lock files.", "Dependency drift risk.", "Pick npm or bun."),
        ("P2", "Minimal tests.", "Regressions likely.", "Add real test coverage."),
    ], [0.55 * inch, 1.65 * inch, 1.75 * inch, 2.55 * inch], font_size=6.6, header_fill=RISK_FILL))

    story.append(h1("15. Unfinished Work"))
    story.append(table([["Area", "Evidence", "Completion Needed"]] + [
        ("Authorization", "canAccess exists but is unused.", "ProtectedRoute, unauthorized page, sidebar filtering, tests."),
        ("Payroll", "Two payroll files; no route.", "Pick one, route it, connect to finance/payroll requirements."),
        ("Finance", "Hardcoded local arrays.", "Connect to inventory, field work, VAT, payroll, and approvals."),
        ("Persistence", "StoreContext mock arrays.", "Database, API, validation, error handling."),
        ("Pump media", "Image fields and placeholders.", "Real images or upload management."),
        ("Invoice", "PrintableInvoice exists but POS duplicates markup.", "Use one component."),
        ("React Query", "Provider exists but no queries.", "Add API query layer or remove."),
        ("Metadata", "Lovable title/description remain.", "Update production metadata."),
    ], [1.25 * inch, 2.3 * inch, 2.95 * inch], font_size=7.0))

    story.append(h1("16. Requirements"))
    story.append(h2("Production Functional Requirements"))
    story.extend([bullet(x) for x in [
        "Real user management with roles, permissions, password reset, account disabling, and audit trail.",
        "Durable product, sale, customer, field work, finance, VAT, payroll, and pump model storage.",
        "Stock reservation, validation, and reconciliation for individual products and pump packages.",
        "Invoice numbering policy, printable/exportable invoices, and immutable posted-sale records.",
        "VAT logic with clear inclusive/exclusive pricing policy and period closing.",
        "Approval workflows for inventory purchases, expenses, payroll, VAT payments, and field work costs.",
        "Data export/import for reports, inventory, finance, and audit.",
    ]])
    story.append(table([["Category", "Requirement"]] + [
        ("Security", "No secrets in client code; backend authorization; HTTPS; secure sessions; audit sensitive actions."),
        ("Reliability", "Backups, validation, error boundaries, network error handling, recovery from failed saves."),
        ("Data integrity", "Transactions for sale creation and stock decrement; immutable financial audit records."),
        ("Performance", "Code splitting, bundle monitoring, efficient tables for larger histories."),
        ("Accessibility", "Keyboard navigation, labels, contrast, focus states, and print checks."),
        ("Deployment", "Environment config, CI checks, rollback strategy."),
    ], [1.35 * inch, 5.15 * inch], font_size=7.2))

    story.append(h1("17. Roadmap and Maintenance"))
    story.append(table([["Phase", "Goal", "Key Work"]] + [
        ("1. Stabilize", "Remove obvious blockers.", "Fix lint, casing, metadata, payroll decision, invoice duplication, VAT display."),
        ("2. Enforce access", "Make roles real.", "ProtectedRoute, sidebar filtering, role tests."),
        ("3. Add persistence", "Stop data loss.", "Database schema, API layer, seed data."),
        ("4. Peachtree import", "Connect accounting without manual export/import.", "Discover Peachtree Quantum 2010/2011 data access, build finance-PC connector, import GL plus AR/AP, enforce access."),
        ("5. Harden rules", "Reliable accounting/stock.", "VAT policy, package stock linkage, sale posting, returns."),
        ("6. QA coverage", "Catch regressions.", "Unit/component/browser tests."),
        ("7. Production", "Deploy safely.", "Auth provider, logs, backups, CI/CD, accessibility review."),
    ], [1.15 * inch, 1.65 * inch, 3.7 * inch], font_size=7.2))
    story.append(h2("Maintenance Guide"))
    story.extend([bullet(x) for x in [
        "Add pages under src/pages, route them in App.tsx, add sidebar entries, update permissions, and test role visibility.",
        "Add products through InventoryPage for runtime testing or initialProducts for seed data.",
        "Add pump models in src/lib/pump-data.ts with performanceData and equipment items.",
        "Prioritize tests for POS, VAT, permissions, inventory, field work, reports, and database-backed mutations.",
    ]])

    story.append(h1("18. Appendices"))
    story.append(table([["Group", "Packages"]] + [
        ("Core", "react, react-dom, vite, typescript, @vitejs/plugin-react-swc"),
        ("Routing/state", "react-router-dom, @tanstack/react-query"),
        ("UI", "Radix UI packages, shadcn/ui components, lucide-react, sonner"),
        ("Styling", "tailwindcss, tailwindcss-animate, autoprefixer, postcss, cva, clsx, tailwind-merge"),
        ("Charts/forms/date", "recharts, react-hook-form, zod, date-fns, react-day-picker"),
        ("Testing/linting", "vitest, jsdom, Testing Library, eslint, typescript-eslint"),
    ], [1.35 * inch, 5.15 * inch], font_size=7.2))
    story.append(h2("Files Worth Fixing First"))
    story.extend([bullet(x) for x in [
        "src/App.tsx: import casing, route guards, payroll route decision.",
        "src/context/AuthContext.tsx: hardcoded credentials, permissions enforcement.",
        "src/context/StoreContext.tsx: persistence boundary, stock updates for pump packages.",
        "src/pages/POSPage.tsx: VAT policy, package product linkage, invoice reuse.",
        "src/pages/VATPage.tsx: transaction total calculation.",
        "src/pages/financepage.tsx: casing, persistence, business integration.",
        "src/pages/payroll.tsx and src/pages/payrollpage.tsx: duplicate/unrouted feature.",
        "index.html: production metadata.",
    ]])
    return story


def build():
    doc = BaseDocTemplate(
        str(OUT),
        pagesize=LETTER,
        leftMargin=1 * inch,
        rightMargin=1 * inch,
        topMargin=0.85 * inch,
        bottomMargin=0.8 * inch,
        title="SolarPump Management System Project Documentation",
        author="Codex",
    )
    frame = Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="normal")
    template = PageTemplate(id="main", frames=[frame], onPage=header_footer)
    doc.addPageTemplates([template])
    doc.build(build_story())
    print(OUT)


if __name__ == "__main__":
    build()
