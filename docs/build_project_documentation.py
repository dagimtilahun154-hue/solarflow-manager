from __future__ import annotations

from datetime import datetime
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "SolarPump_Project_Documentation.docx"

BLUE = RGBColor(46, 116, 181)
DARK_BLUE = RGBColor(31, 77, 120)
INK = RGBColor(18, 32, 48)
MUTED = RGBColor(89, 97, 110)
GRAY_FILL = "F2F4F7"
BLUE_FILL = "E8EEF5"
CALLOUT_FILL = "F4F6F9"
RISK_FILL = "FFF2F2"
SUCCESS_FILL = "ECFDF3"
WARNING_FILL = "FFFAEB"


def set_run_font(run, name="Calibri", size=None, color=None, bold=None, italic=None):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:ascii"), name)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), name)
    if size is not None:
        run.font.size = Pt(size)
    if color is not None:
        run.font.color.rgb = color
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def shade_cell(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def cell_margins(cell, top=80, start=120, bottom=80, end=120):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for m, v in [("top", top), ("start", start), ("bottom", bottom), ("end", end)]:
        node = tc_mar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(v))
        node.set(qn("w:type"), "dxa")


def table_borders(table, color="D7DBE2", size="4"):
    tbl_pr = table._tbl.tblPr
    borders = tbl_pr.first_child_found_in("w:tblBorders")
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ["top", "left", "bottom", "right", "insideH", "insideV"]:
        tag = f"w:{edge}"
        el = borders.find(qn(tag))
        if el is None:
            el = OxmlElement(tag)
            borders.append(el)
        el.set(qn("w:val"), "single")
        el.set(qn("w:sz"), size)
        el.set(qn("w:space"), "0")
        el.set(qn("w:color"), color)


def set_table_geometry(table, widths_inches):
    table.alignment = WD_TABLE_ALIGNMENT.LEFT
    table.autofit = False
    total_dxa = int(sum(widths_inches) * 1440)
    tbl_pr = table._tbl.tblPr
    tbl_w = tbl_pr.first_child_found_in("w:tblW")
    if tbl_w is None:
        tbl_w = OxmlElement("w:tblW")
        tbl_pr.append(tbl_w)
    tbl_w.set(qn("w:w"), str(total_dxa))
    tbl_w.set(qn("w:type"), "dxa")
    tbl_ind = tbl_pr.first_child_found_in("w:tblInd")
    if tbl_ind is None:
        tbl_ind = OxmlElement("w:tblInd")
        tbl_pr.append(tbl_ind)
    tbl_ind.set(qn("w:w"), "120")
    tbl_ind.set(qn("w:type"), "dxa")

    grid = table._tbl.tblGrid
    if grid is None:
        grid = OxmlElement("w:tblGrid")
        table._tbl.insert(0, grid)
    for child in list(grid):
        grid.remove(child)
    for width in widths_inches:
        col = OxmlElement("w:gridCol")
        col.set(qn("w:w"), str(int(width * 1440)))
        grid.append(col)

    for row in table.rows:
        for idx, cell in enumerate(row.cells):
            if idx < len(widths_inches):
                cell.width = Inches(widths_inches[idx])
                tc_pr = cell._tc.get_or_add_tcPr()
                tc_w = tc_pr.first_child_found_in("w:tcW")
                if tc_w is None:
                    tc_w = OxmlElement("w:tcW")
                    tc_pr.append(tc_w)
                tc_w.set(qn("w:w"), str(int(widths_inches[idx] * 1440)))
                tc_w.set(qn("w:type"), "dxa")
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            cell_margins(cell)


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def set_paragraph_border_bottom(paragraph, color="D7DBE2", size="8", space="6"):
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = p_pr.find(qn("w:pBdr"))
    if p_bdr is None:
        p_bdr = OxmlElement("w:pBdr")
        p_pr.append(p_bdr)
    bottom = p_bdr.find(qn("w:bottom"))
    if bottom is None:
        bottom = OxmlElement("w:bottom")
        p_bdr.append(bottom)
    bottom.set(qn("w:val"), "single")
    bottom.set(qn("w:sz"), size)
    bottom.set(qn("w:space"), space)
    bottom.set(qn("w:color"), color)


def add_page_number(paragraph):
    run = paragraph.add_run()
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = "PAGE"
    fld_sep = OxmlElement("w:fldChar")
    fld_sep.set(qn("w:fldCharType"), "separate")
    text = OxmlElement("w:t")
    text.text = "1"
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.extend([fld_begin, instr, fld_sep, text, fld_end])


def configure_styles(doc):
    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)
    normal.font.color.rgb = INK
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.25

    for name, size, color, before, after in [
        ("Heading 1", 16, BLUE, 18, 10),
        ("Heading 2", 13, BLUE, 14, 7),
        ("Heading 3", 12, DARK_BLUE, 10, 5),
    ]:
        style = styles[name]
        style.font.name = "Calibri"
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.color.rgb = color
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.keep_with_next = True

    for name in ["List Bullet", "List Number"]:
        style = styles[name]
        style.font.name = "Calibri"
        style.font.size = Pt(11)
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style.paragraph_format.left_indent = Inches(0.375)
        style.paragraph_format.first_line_indent = Inches(-0.188)
        style.paragraph_format.space_after = Pt(4)
        style.paragraph_format.line_spacing = 1.25

    code = styles.add_style("CodeInline", 1)
    code.font.name = "Consolas"
    code.font.size = Pt(9)
    code.font.color.rgb = RGBColor(60, 60, 60)
    code._element.rPr.rFonts.set(qn("w:ascii"), "Consolas")
    code._element.rPr.rFonts.set(qn("w:hAnsi"), "Consolas")


def add_title_page(doc):
    section = doc.sections[0]
    section.different_first_page_header_footer = True

    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(34)
    p.paragraph_format.space_after = Pt(8)
    r = p.add_run("SolarPump Management System")
    set_run_font(r, size=28, color=INK, bold=True)

    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(24)
    r = p.add_run("Project Documentation and Implementation Reference")
    set_run_font(r, size=15, color=MUTED)

    rule = doc.add_paragraph()
    set_paragraph_border_bottom(rule, color="2E74B5", size="12", space="6")
    rule.paragraph_format.space_after = Pt(20)

    add_callout(
        doc,
        "Document purpose",
        "This document captures the current state of the SolarPump application, including architecture, feature behavior, setup commands, data model, quality status, unfinished work, risks, production requirements, and a recommended roadmap.",
        fill=CALLOUT_FILL,
    )

    add_key_value_table(
        doc,
        [
            ("Project path", str(ROOT)),
            ("Application type", "Client-side Vite React SPA"),
            ("Primary domain", "Solar pump sales, inventory, field work, VAT, finance, and reporting"),
            ("Documentation date", "2026-06-13"),
            ("Prepared from", "Static source review plus build, lint, and test checks"),
            ("Current status", "Working prototype with mock data and demo authentication"),
        ],
        widths=(1.65, 4.85),
    )

    doc.add_paragraph().paragraph_format.space_after = Pt(36)
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r = p.add_run("Prepared for project handoff, maintenance, and production planning")
    set_run_font(r, size=10, color=MUTED, italic=True)
    doc.add_page_break()


def add_running_header_footer(doc):
    for section in doc.sections:
        header = section.header
        p = header.paragraphs[0] if header.paragraphs else header.add_paragraph()
        p.text = ""
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        r = p.add_run("SolarPump Project Documentation")
        set_run_font(r, size=9, color=MUTED, bold=True)
        set_paragraph_border_bottom(p, color="D7DBE2", size="4", space="2")

        footer = section.footer
        fp = footer.paragraphs[0] if footer.paragraphs else footer.add_paragraph()
        fp.text = ""
        fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        r = fp.add_run("Page ")
        set_run_font(r, size=9, color=MUTED)
        add_page_number(fp)


def add_paragraph(doc, text, style=None, bold=False, italic=False, color=None, after=None):
    p = doc.add_paragraph(style=style)
    if after is not None:
        p.paragraph_format.space_after = Pt(after)
    r = p.add_run(text)
    set_run_font(r, bold=bold, italic=italic, color=color)
    return p


def add_bullets(doc, items):
    for item in items:
        add_paragraph(doc, item, style="List Bullet")


def add_numbers(doc, items):
    for item in items:
        add_paragraph(doc, item, style="List Number")


def add_callout(doc, title, body, fill=CALLOUT_FILL):
    table = doc.add_table(rows=1, cols=1)
    set_table_geometry(table, [6.5])
    table_borders(table, color="D7DBE2", size="4")
    cell = table.cell(0, 0)
    shade_cell(cell, fill)
    cell_margins(cell, top=110, bottom=110, start=160, end=160)
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(3)
    r = p.add_run(title)
    set_run_font(r, size=10.5, color=DARK_BLUE, bold=True)
    p2 = cell.add_paragraph()
    p2.paragraph_format.space_after = Pt(0)
    r2 = p2.add_run(body)
    set_run_font(r2, size=10, color=INK)
    doc.add_paragraph().paragraph_format.space_after = Pt(4)


def add_key_value_table(doc, rows, widths=(1.9, 4.6), header=None, fill=GRAY_FILL):
    table = doc.add_table(rows=0, cols=2)
    set_table_geometry(table, list(widths))
    table_borders(table)
    if header:
        row = table.add_row()
        row.cells[0].merge(row.cells[1])
        shade_cell(row.cells[0], BLUE_FILL)
        p = row.cells[0].paragraphs[0]
        r = p.add_run(header)
        set_run_font(r, size=10, color=DARK_BLUE, bold=True)
    for label, value in rows:
        row = table.add_row()
        shade_cell(row.cells[0], fill)
        for cell in row.cells:
            cell_margins(cell)
        p0 = row.cells[0].paragraphs[0]
        r0 = p0.add_run(label)
        set_run_font(r0, size=9.5, color=INK, bold=True)
        p1 = row.cells[1].paragraphs[0]
        r1 = p1.add_run(value)
        set_run_font(r1, size=9.5, color=INK)
    doc.add_paragraph().paragraph_format.space_after = Pt(4)
    return table


def add_table(doc, headers, rows, widths, header_fill=BLUE_FILL, font_size=9):
    table = doc.add_table(rows=1, cols=len(headers))
    set_table_geometry(table, widths)
    table_borders(table)
    set_repeat_table_header(table.rows[0])
    for idx, header in enumerate(headers):
        cell = table.cell(0, idx)
        shade_cell(cell, header_fill)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(header)
        set_run_font(r, size=font_size, color=DARK_BLUE, bold=True)
    for row_data in rows:
        row = table.add_row()
        for idx, value in enumerate(row_data):
            cell = row.cells[idx]
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            r = p.add_run(str(value))
            set_run_font(r, size=font_size, color=INK)
    doc.add_paragraph().paragraph_format.space_after = Pt(4)
    return table


def heading(doc, level, text):
    return doc.add_heading(text, level=level)


def add_static_toc(doc):
    heading(doc, 1, "Contents")
    rows = [
        ("1", "Executive Summary"),
        ("2", "Project Identity and Scope"),
        ("3", "Technology Stack"),
        ("4", "Repository Structure"),
        ("5", "Architecture"),
        ("6", "Setup and Operating Commands"),
        ("7", "Authentication and Access Model"),
        ("8", "Feature Reference"),
        ("9", "Data Model and Mock Data"),
        ("10", "Database and Persistence Plan"),
        ("11", "Business Rules and Calculations"),
        ("12", "UI and Design System"),
        ("13", "Quality Status"),
        ("14", "Known Issues and Risks"),
        ("15", "Unfinished Work"),
        ("16", "Requirements"),
        ("17", "Recommended Roadmap"),
        ("18", "Maintenance Guide"),
        ("19", "Appendices"),
    ]
    add_table(doc, ["Section", "Topic"], rows, [0.75, 5.75], font_size=9.5)


def add_executive_summary(doc):
    heading(doc, 1, "1. Executive Summary")
    add_paragraph(
        doc,
        "SolarPump Management System is a Vite, React, and TypeScript single-page application for managing a solar pump business. It covers dashboard metrics, point of sale, inventory, pump package cataloging, field work tracking, finance requests, VAT history, and reports.",
    )
    add_paragraph(
        doc,
        "The application is currently best described as a polished prototype or internal demo. The UI is functional, the production build succeeds, and the main workflows can be explored locally. However, all business data is mock or in-memory client state, authentication is hardcoded, and several production controls are unfinished.",
    )
    add_callout(
        doc,
        "Current assessment",
        "Ready for local demonstration and iterative development. Not ready for production business use until persistence, real authentication, authorization enforcement, accounting validation, and test coverage are added.",
        fill=WARNING_FILL,
    )
    add_table(
        doc,
        ["Area", "Status", "Evidence"],
        [
            ("Build", "Pass", "npm run build completed successfully with Vite."),
            ("Tests", "Pass, minimal", "npm run test passed 1 placeholder Vitest test after sandbox escalation."),
            ("Lint", "Fail", "Three lint errors in generated UI/Tailwind files plus warnings."),
            ("Data persistence", "Missing", "StoreContext keeps products, sales, and field work in React state only."),
            ("Authentication", "Demo only", "Hardcoded users and passwords in AuthContext."),
            ("Authorization", "Defined but not enforced", "canAccess exists but routes and sidebar do not apply it."),
            ("Repository status", "No Git metadata", "The checked folder is not a Git repository."),
        ],
        [1.35, 1.35, 3.8],
        font_size=8.7,
    )


def add_project_identity(doc):
    heading(doc, 1, "2. Project Identity and Scope")
    add_key_value_table(
        doc,
        [
            ("Package name", "vite_react_shadcn_ts"),
            ("Visible brand", "SolarPump"),
            ("Application title in UI", "Solar Pump Management"),
            ("Currency display", "ETB"),
            ("VAT rate", "15 percent"),
            ("Generated origin", "Lovable starter project, customized into a solar pump management prototype"),
            ("Primary users", "Manager, finance officer, store keeper, and field work controller"),
        ],
        header="Project facts",
    )
    heading(doc, 2, "Business Scope")
    add_bullets(
        doc,
        [
            "Sell solar pump equipment and installation packages through a point-of-sale screen.",
            "Track inventory quantities, costs, selling prices, and stock health.",
            "Browse pump package models and load equipment lists into POS or field work records.",
            "Record field work jobs, assigned workers, equipment usage, return forms, and overdue jobs.",
            "Summarize sales, profit, VAT, stock, field work, and equipment usage through dashboards and reports.",
            "Model basic finance requests, expense approvals, and budget values.",
        ],
    )
    heading(doc, 2, "Out of Scope in Current Code")
    add_bullets(
        doc,
        [
            "Server-side authentication, authorization, database persistence, audit logs, and file storage.",
            "Real payment processing, invoicing APIs, tax filing integrations, and accounting ledger posting.",
            "Multi-user conflict handling, role-admin screens, backup/restore, and deployment automation.",
            "Full automated testing across business rules, forms, routing, and permissions.",
        ],
    )


def add_technology_stack(doc):
    heading(doc, 1, "3. Technology Stack")
    add_table(
        doc,
        ["Layer", "Technology", "Current Use"],
        [
            ("Runtime/build", "Vite 5, TypeScript 5, React 18", "Local dev server, SPA build, JSX compilation via SWC."),
            ("Routing", "react-router-dom 6", "BrowserRouter with explicit route table in App.tsx."),
            ("State", "React Context and useState", "AuthContext and StoreContext hold all runtime state."),
            ("Server cache", "@tanstack/react-query", "Provider is configured, but no API queries are currently used."),
            ("UI primitives", "shadcn/ui, Radix UI", "Generated component library under src/components/ui."),
            ("Styling", "Tailwind CSS, CSS variables", "Theme tokens in src/index.css and tailwind.config.ts."),
            ("Charts", "Recharts", "Dashboard and reports charts."),
            ("Forms/utilities", "react-hook-form, zod, date-fns", "Mostly date-fns and local form state in current pages."),
            ("Notifications", "sonner and shadcn toast", "Toast feedback for login, CRUD actions, POS, and security checks."),
            ("Testing", "Vitest, Testing Library, jsdom", "Configured, but only a placeholder test exists."),
        ],
        [1.2, 2.0, 3.3],
        font_size=8.3,
    )
    heading(doc, 2, "Scripts")
    add_table(
        doc,
        ["Command", "Purpose", "Observed Status"],
        [
            ("npm run dev", "Start Vite development server, configured for port 8080.", "Not run during this audit."),
            ("npm run build", "Create production static build under dist/.", "Pass."),
            ("npm run build:dev", "Create development-mode build.", "Not run."),
            ("npm run lint", "Run ESLint across the project.", "Fail: 3 errors, 11 warnings."),
            ("npm run preview", "Serve built output locally.", "Not run."),
            ("npm run test", "Run Vitest test suite.", "Pass after running outside sandbox."),
            ("npm run test:watch", "Interactive Vitest watch mode.", "Not run."),
        ],
        [1.4, 3.35, 1.75],
        font_size=8.3,
    )


def add_repository_structure(doc):
    heading(doc, 1, "4. Repository Structure")
    add_table(
        doc,
        ["Path", "Purpose"],
        [
            ("src/App.tsx", "Application providers, authentication wrapper, and route table."),
            ("src/main.tsx", "React root creation and CSS import."),
            ("src/context/AuthContext.tsx", "Demo users, sessionStorage login state, security code, intended permissions."),
            ("src/context/StoreContext.tsx", "In-memory product, sales, and field work state plus mutations."),
            ("src/lib/data.ts", "Product, customer, sale types; product categories; initial products; mock sales; VAT rate."),
            ("src/lib/pump-data.ts", "Pump categories, models, performance data, equipment lists, and pump helpers."),
            ("src/lib/fieldwork-data.ts", "Field work, worker, return form types and mock field work records."),
            ("src/pages", "Feature pages for dashboard, POS, inventory, pumps, field work, finance, reports, VAT, payroll, login, and 404."),
            ("src/components", "App layout, sidebar, navigation link, security dialog, invoice component, and shadcn UI folder."),
            ("src/test", "Vitest setup and placeholder example test."),
            ("public", "Static favicon, placeholder SVG, and robots.txt."),
            ("vite.config.ts", "Vite React SWC plugin, Lovable tagger in development, alias @ -> src, server port 8080."),
            ("tailwind.config.ts", "Tailwind content paths, theme extensions, colors, border radius, animations."),
            ("components.json", "shadcn/ui configuration and aliases."),
        ],
        [2.35, 4.15],
        font_size=8.2,
    )
    add_callout(
        doc,
        "Generated artifacts",
        "node_modules is present in the folder, and dist/ was produced by the build check. package-lock.json plus bun.lock and bun.lockb are all present, which indicates mixed package-manager history.",
        fill=CALLOUT_FILL,
    )


def add_architecture(doc):
    heading(doc, 1, "5. Architecture")
    heading(doc, 2, "Runtime Architecture")
    add_table(
        doc,
        ["Stage", "Component", "Responsibility"],
        [
            ("1", "main.tsx", "Mounts React into #root and imports global Tailwind CSS."),
            ("2", "App.tsx", "Creates QueryClientProvider, TooltipProvider, Toaster components, and AuthProvider."),
            ("3", "AuthenticatedApp", "Shows LoginPage when not authenticated; otherwise wraps routes in StoreProvider and AppLayout."),
            ("4", "StoreProvider", "Initializes products, sales, and field work from mock data; exposes mutation helpers."),
            ("5", "BrowserRouter and Routes", "Maps URL paths to page components."),
            ("6", "AppLayout and AppSidebar", "Provides persistent sidebar navigation, header, and content area."),
        ],
        [0.55, 1.8, 4.15],
        font_size=8.4,
    )
    heading(doc, 2, "Route Map")
    add_table(
        doc,
        ["Route", "Page", "Status"],
        [
            ("/", "Dashboard", "Active"),
            ("/pos", "POSPage", "Active"),
            ("/inventory", "InventoryPage", "Active"),
            ("/reports", "ReportsPage", "Active"),
            ("/vat", "VATPage", "Active"),
            ("/pumps", "PumpProductsPage", "Active"),
            ("/pumps/:id", "PumpDetailPage", "Active"),
            ("/fieldwork", "FieldWorkPage", "Active"),
            ("/finance", "FinancePage", "Active, but filename casing mismatch on case-sensitive systems"),
            ("/payroll", "PayrollPage", "Not routed, although permission entries and page files exist"),
            ("*", "NotFound", "Fallback 404 page"),
        ],
        [1.15, 2.0, 3.35],
        font_size=8.4,
    )
    heading(doc, 2, "State Boundaries")
    add_bullets(
        doc,
        [
            "AuthContext owns currentUser, login, logout, security-code verification, and intended role permissions.",
            "StoreContext owns products, sales, and fieldWorks. It exposes addSale, updateProduct, addProduct, deleteProduct, setFieldWorks, and addReturnForm.",
            "Feature pages use local useState for dialogs, filters, form state, and unsaved edits.",
            "There is no API layer, environment configuration, backend adapter, repository layer, or durable browser storage for business data.",
        ],
    )


def add_setup_commands(doc):
    heading(doc, 1, "6. Setup and Operating Commands")
    heading(doc, 2, "Prerequisites")
    add_bullets(
        doc,
        [
            "Node.js and npm installed locally.",
            "Project dependencies installed with npm install or npm i.",
            "A browser for local development testing.",
        ],
    )
    heading(doc, 2, "Local Development")
    add_numbers(
        doc,
        [
            "Open a terminal in the project folder.",
            "Run npm install if dependencies are not already present.",
            "Run npm run dev.",
            "Open the Vite URL. The configured server port is 8080.",
            "Sign in with a demo account listed in the Login section.",
        ],
    )
    heading(doc, 2, "Build and Validation")
    add_table(
        doc,
        ["Task", "Command", "Notes"],
        [
            ("Production build", "npm run build", "Builds static files to dist/."),
            ("Local preview", "npm run preview", "Serves the built dist output."),
            ("Lint", "npm run lint", "Currently fails; see Quality Status."),
            ("Test", "npm run test", "Currently passes only a placeholder test."),
        ],
        [1.4, 1.6, 3.5],
        font_size=8.7,
    )


def add_auth_access(doc):
    heading(doc, 1, "7. Authentication and Access Model")
    add_paragraph(
        doc,
        "Authentication is implemented entirely on the client. Demo users are hardcoded in AuthContext, and the selected user is stored in sessionStorage under solar_user. The security code for protected edits is also hardcoded.",
    )
    add_table(
        doc,
        ["Username", "Password", "Role", "Display Name"],
        [
            ("manager", "123", "manager", "Main Manager"),
            ("finance", "123", "finance", "Finance Officer"),
            ("store", "123", "storekeeper", "Store Keeper"),
            ("field", "123", "fieldwork", "Field Work Controller"),
        ],
        [1.3, 1.1, 1.35, 2.75],
        font_size=8.7,
    )
    heading(doc, 2, "Intended Permissions")
    add_table(
        doc,
        ["Role", "Allowed Paths Defined in Code"],
        [
            ("manager", "/, /pos, /inventory, /pumps, /fieldwork, /reports, /vat, /payroll, /finance"),
            ("finance", "/finance, /payroll, /reports, /vat"),
            ("storekeeper", "/inventory"),
            ("fieldwork", "/fieldwork"),
        ],
        [1.35, 5.15],
        font_size=8.4,
    )
    add_callout(
        doc,
        "Important gap",
        "The permission map is not enforced by route guards or the sidebar. Once a user is logged in, all routed pages can be reached directly. This must be fixed before production use.",
        fill=RISK_FILL,
    )


FEATURE_ROWS = [
    (
        "Login",
        "src/pages/LoginPage.tsx",
        "No route when unauthenticated",
        "Displays brand, username/password form, loading delay, toast feedback, and demo account list.",
        "Uses AuthContext.login. No server verification, password hashing, lockout, MFA, or role-specific redirect.",
    ),
    (
        "Dashboard",
        "src/pages/Dashboard.tsx",
        "/",
        "Shows total sales, products, customers, profit, VAT, charts, expandable metric cards, low-stock/out-of-stock notices, active field work, overdue jobs, and recent transactions.",
        "Uses products, sales, and fieldWorks from StoreContext. Data is mock/in-memory.",
    ),
    (
        "Point of Sale",
        "src/pages/POSPage.tsx",
        "/pos",
        "Captures customer details, sale date, manual product selections, model-based package loading, VAT inclusion, cart quantities, totals, profit, sale completion, inventory decrement, and printable invoice.",
        "Manual products decrement stock. Model package items use synthetic IDs and do not decrement actual inventory products.",
    ),
    (
        "Inventory",
        "src/pages/InventoryPage.tsx",
        "/inventory",
        "Lists products, search, category filter, stock badges, low-stock summary, add product, edit product, delete product, and security-code gate for edit/delete.",
        "Changes are only in React state and reset after refresh. Add product is not security gated.",
    ),
    (
        "Pump Products",
        "src/pages/PumpProductsPage.tsx",
        "/pumps",
        "Shows pump categories, model cards, model count, power, voltage, max head, equipment count, and navigation to details.",
        "Only one category is currently populated. Product imagery is represented by placeholders/icons.",
    ),
    (
        "Pump Detail",
        "src/pages/PumpDetailPage.tsx",
        "/pumps/:id",
        "Shows model specs, performance table, equipment list, total equipment cost, edit modes protected by security code, and Sell This Model link into POS.",
        "Performance/equipment edits are local component state only and do not persist to shared pump data.",
    ),
    (
        "Field Work",
        "src/pages/FieldWorkPage.tsx",
        "/fieldwork",
        "Creates and edits field work records, filters/searches jobs, marks completed, deletes records, tracks workers, dates, locations, equipment, behavior ratings, payments, overdue alerts, expanded details, and return forms.",
        "CRUD is in-memory only. Completion is not security gated. Equipment usage does not automatically adjust inventory.",
    ),
    (
        "Finance",
        "src/pages/financepage.tsx",
        "/finance",
        "Manages hardcoded cost requests, expense requests, approve/reject status, add expense request, and daily/monthly/yearly budgets.",
        "Finance data is local page state only and not connected to sales, VAT, payroll, or field work values.",
    ),
    (
        "Reports",
        "src/pages/ReportsPage.tsx",
        "/reports",
        "Includes sales, inventory, VAT, and field work tabs; period filtering; charts; sales details; category inventory; full inventory value; VAT transactions; field work activity; equipment usage summary; and print button.",
        "Reports only reflect current in-memory data. No export to CSV/PDF except browser print.",
    ),
    (
        "VAT History",
        "src/pages/VATPage.tsx",
        "/vat",
        "Summarizes VAT-inclusive sales, VAT collected, VAT payable, monthly VAT breakdown, and transaction details.",
        "The transaction total displays totalSell + vatAmount, but POS appears to treat totalSell as already VAT-inclusive. This may overstate totals.",
    ),
    (
        "Payroll",
        "src/pages/payroll.tsx and src/pages/payrollpage.tsx",
        "Not routed",
        "Two similar worker salary management pages exist with add, edit, delete, total payroll, and job description content.",
        "Unreachable from current router/sidebar. Duplicate files should be consolidated and routed or removed.",
    ),
    (
        "Not Found",
        "src/pages/NotFound.tsx",
        "*",
        "Logs an invalid route and shows a simple 404 page with link back home.",
        "No access control or analytics integration.",
    ),
]


def add_feature_reference(doc):
    heading(doc, 1, "8. Feature Reference")
    add_paragraph(
        doc,
        "The following pages define the user-facing surface of the current application. Each row captures current behavior and the most important limitation or unfinished area.",
    )
    add_table(
        doc,
        ["Feature", "Route", "Capabilities", "Limitations"],
        [(name, route, behavior, limitations) for name, _source, route, behavior, limitations in FEATURE_ROWS],
        [1.0, 1.05, 2.65, 1.8],
        font_size=7.5,
    )
    heading(doc, 2, "Feature Source Files")
    add_table(
        doc,
        ["Feature", "Source File"],
        [(name, source) for name, source, _route, _behavior, _limitations in FEATURE_ROWS],
        [1.75, 4.75],
        font_size=8.7,
    )


def add_data_model(doc):
    heading(doc, 1, "9. Data Model and Mock Data")
    heading(doc, 2, "Core Type Reference")
    add_table(
        doc,
        ["Type", "Source", "Key Fields"],
        [
            ("Customer", "src/lib/data.ts", "id, name, phone, location"),
            ("Product", "src/lib/data.ts", "id, name, category, quantity, costPrice, sellPrice, unit, image"),
            ("SaleItem", "src/lib/data.ts", "productId, productName, quantity, price, cost"),
            ("Sale", "src/lib/data.ts", "id, date, customer, items, totalSell, totalCost, profit, vatIncluded, vatAmount, netAmount"),
            ("EquipmentItem", "src/lib/pump-data.ts", "productId, name, quantity, unit, price"),
            ("PumpModel", "src/lib/pump-data.ts", "id, model, power, voltage, description, performanceData, equipment"),
            ("PumpCategory", "src/lib/pump-data.ts", "id, name, description, icon, models"),
            ("FieldWorker", "src/lib/fieldwork-data.ts", "name, id, behaviorRating, perDiem, payment"),
            ("FieldWorkEquipment", "src/lib/fieldwork-data.ts", "name, quantityTaken, quantityReturned, quantityUsed, unit"),
            ("ReturnForm", "src/lib/fieldwork-data.ts", "id, fieldWorkId, workerName, date, returnedMaterials, comments, otherNotes, status"),
            ("FieldWork", "src/lib/fieldwork-data.ts", "id, startDate, endDate, workers, pumpModel, location, status, equipment, notes, returnForms"),
            ("FinanceItem", "src/pages/financepage.tsx", "id, title, source, amount, status"),
        ],
        [1.45, 1.8, 3.25],
        font_size=7.8,
    )
    heading(doc, 2, "Seed Data")
    add_table(
        doc,
        ["Dataset", "Source", "Current Contents"],
        [
            ("initialProducts", "src/lib/data.ts", "32 products across pump equipment, solar panels, installation materials, HDPE fittings, GS fittings, foot valves, accessories, and pipes."),
            ("mockSales", "src/lib/data.ts", "3 sales in March 2026, including VAT and non-VAT transactions."),
            ("pumpCategories", "src/lib/pump-data.ts", "1 category containing 7 AC/DC solar pump models from 2200W to 15000W."),
            ("mockFieldWork", "src/lib/fieldwork-data.ts", "2 field work records, one completed and one in progress."),
            ("Finance page state", "src/pages/financepage.tsx", "3 starting cost requests, 2 starting expense requests, and budget text fields."),
        ],
        [1.45, 1.85, 3.2],
        font_size=8.1,
    )
    heading(doc, 2, "Product Categories")
    add_bullets(
        doc,
        [
            "Pump Equipment",
            "Solar Panels",
            "Installation Materials",
            "HDPE Fittings",
            "GS Fittings",
            "Foot Valves",
            "Accessories",
            "Pipes",
        ],
    )


def add_database_plan(doc):
    heading(doc, 1, "10. Database and Persistence Plan")
    add_callout(
        doc,
        "Current database status",
        "The current project does not contain a database, ORM, migrations, API routes, server code, or durable client storage for business records. All core business state is initialized from TypeScript mock arrays and stored in React memory during the browser session.",
        fill=WARNING_FILL,
    )
    heading(doc, 2, "Recommended Database Direction")
    add_paragraph(
        doc,
        "For production, the application should use a relational database because the business domain has strong relationships between customers, sales, sale items, products, inventory movements, pump packages, field work, payroll, finance approvals, VAT periods, and audit logs. PostgreSQL is the recommended default. SQLite can work for an offline single-machine version, and Supabase/Postgres can work if the team wants hosted authentication plus database services.",
    )
    add_table(
        doc,
        ["Option", "Best Fit", "Tradeoffs"],
        [
            ("PostgreSQL", "Production multi-user deployment.", "Strong relational integrity, indexing, transactions, reporting, and extensions. Requires backend/API and hosting."),
            ("Supabase", "Fast hosted Postgres plus auth.", "Good acceleration path for this React app. Requires careful row-level security and backend policies."),
            ("SQLite", "Single-machine desktop/offline deployment.", "Simple and portable, but weaker for concurrent multi-user use and remote access."),
            ("Browser localStorage/IndexedDB", "Temporary demo persistence only.", "Fast to add but not suitable for trusted finance, inventory, or audit records."),
        ],
        [1.25, 2.2, 3.05],
        font_size=8.1,
    )
    heading(doc, 2, "Core Schema Proposal")
    add_table(
        doc,
        ["Table", "Purpose", "Key Columns"],
        [
            ("roles", "Defines application roles.", "id, name, description, created_at"),
            ("users", "Stores real user accounts.", "id, role_id, name, username/email, password_hash or auth_provider_id, status, last_login_at, created_at"),
            ("permissions", "Optional granular permission catalog.", "id, key, description"),
            ("role_permissions", "Maps roles to permissions.", "role_id, permission_id"),
            ("product_categories", "Normalizes product categories.", "id, name, sort_order, active"),
            ("products", "Stores inventory products.", "id, category_id, sku, name, unit, cost_price, sell_price, quantity_on_hand, reorder_level, image_url, active"),
            ("customers", "Stores sale/customer records.", "id, name, phone, location, notes, created_at"),
            ("sales", "Sale header/invoice record.", "id, invoice_no, sale_date, customer_id, user_id, subtotal, total_cost, profit, vat_included, vat_amount, net_amount, total_amount, status"),
            ("sale_items", "Line items for each sale.", "id, sale_id, product_id, product_name_snapshot, quantity, unit_price, unit_cost, line_total, line_cost"),
            ("inventory_movements", "Audit trail for stock changes.", "id, product_id, movement_type, quantity, source_type, source_id, previous_quantity, new_quantity, user_id, created_at"),
            ("pump_categories", "Pump category catalog.", "id, name, description, icon, active"),
            ("pump_models", "Pump model catalog.", "id, category_id, model, power, voltage, description, image_url, controller_image_url, panel_image_url, active"),
            ("pump_performance_points", "Head/flow data per pump.", "id, pump_model_id, head, flow, sort_order"),
            ("pump_model_equipment", "Bill of materials for pump package.", "id, pump_model_id, product_id, name_snapshot, quantity, unit, price"),
            ("field_work_jobs", "Field installation/service work.", "id, start_date, end_date, pump_model_id, pump_model_snapshot, location, status, notes, created_by, completed_at"),
            ("field_work_workers", "Workers assigned to jobs.", "id, field_work_id, worker_id, worker_name_snapshot, behavior_rating, per_diem, payment"),
            ("field_work_equipment", "Equipment taken/returned/used.", "id, field_work_id, product_id, name_snapshot, quantity_taken, quantity_returned, quantity_used, unit"),
            ("return_forms", "Worker/material return form header.", "id, field_work_id, worker_id, date, comments, other_notes, status, reviewed_by, approved_by"),
            ("return_form_items", "Returned material rows.", "id, return_form_id, product_id, name_snapshot, quantity, condition"),
            ("finance_requests", "Cost and expense approval records.", "id, request_type, title, source, source_type, source_id, amount, status, requested_by, approved_by, rejected_by, created_at"),
            ("budgets", "Budget values by period.", "id, period_type, period_start, period_end, amount, created_by, updated_at"),
            ("workers", "Reusable worker/personnel records.", "id, name, role_title, phone, status, created_at"),
            ("payroll_entries", "Monthly salary/payment records.", "id, worker_id, period_start, period_end, salary, bonus, deductions, status, paid_at"),
            ("vat_periods", "Monthly/period VAT summaries.", "id, period_start, period_end, total_sales, vat_collected, vat_payable, status, closed_by, closed_at"),
            ("accounting_connections", "External accounting company connection records.", "id, source_system, company_name, company_path, version, status, created_by, created_at"),
            ("accounting_connector_devices", "Registered Windows finance-PC connector devices.", "id, connection_id, device_name, token_hash, active_lease_until, last_seen_at, status"),
            ("accounting_sync_runs", "Peachtree import run history.", "id, connection_id, connector_device_id, started_at, finished_at, status, rows_read, rows_inserted, rows_updated, exception_count"),
            ("accounting_accounts", "Imported Peachtree chart of accounts.", "id, connection_id, source_record_id, account_no, name, type, balance, last_synced_at"),
            ("accounting_customers", "Imported Peachtree AR customers.", "id, connection_id, source_record_id, name, phone, balance, last_synced_at"),
            ("accounting_vendors", "Imported Peachtree AP vendors.", "id, connection_id, source_record_id, name, phone, balance, last_synced_at"),
            ("accounting_invoices", "Imported Peachtree invoices and bills.", "id, connection_id, source_record_id, customer_or_vendor_id, invoice_no, invoice_date, due_date, amount, balance, status"),
            ("accounting_payments", "Imported Peachtree receipts and payments.", "id, connection_id, source_record_id, payment_date, party_id, amount, method, reference_no"),
            ("accounting_journal_entries", "Imported Peachtree GL activity.", "id, connection_id, source_record_id, entry_date, account_id, debit, credit, memo"),
            ("accounting_balances", "Imported Peachtree period balances.", "id, connection_id, account_id, period_start, period_end, debit, credit, balance"),
            ("accounting_sync_exceptions", "Rows that could not be imported cleanly.", "id, sync_run_id, source_table, source_record_id, severity, message, raw_payload, resolved_by"),
            ("audit_logs", "Sensitive action history.", "id, user_id, action, entity_type, entity_id, before_json, after_json, created_at"),
        ],
        [1.55, 1.95, 3.0],
        font_size=6.8,
        header_fill=BLUE_FILL,
    )
    heading(doc, 2, "Relationship Map")
    add_table(
        doc,
        ["Relationship", "Cardinality", "Business Meaning"],
        [
            ("roles -> users", "1 to many", "Each user belongs to one role; each role can have many users."),
            ("roles -> permissions", "many to many", "Roles can be granted multiple capabilities through role_permissions."),
            ("product_categories -> products", "1 to many", "Products belong to a normalized inventory category."),
            ("customers -> sales", "1 to many", "A customer may have multiple sales."),
            ("sales -> sale_items", "1 to many", "Each sale has one or more item rows."),
            ("products -> sale_items", "1 to many", "Sale rows should reference products when stock is tracked."),
            ("products -> inventory_movements", "1 to many", "Every stock change should create an auditable movement row."),
            ("pump_categories -> pump_models", "1 to many", "A category contains one or more pump models."),
            ("pump_models -> pump_performance_points", "1 to many", "A pump model has many head/flow points."),
            ("pump_models -> pump_model_equipment", "1 to many", "A pump model has a bill of materials."),
            ("products -> pump_model_equipment", "1 to many", "Package equipment should link to real stock products where possible."),
            ("pump_models -> field_work_jobs", "1 to many", "A field work job may be created from a selected pump model."),
            ("field_work_jobs -> field_work_workers", "1 to many", "A job can have multiple assigned workers."),
            ("field_work_jobs -> field_work_equipment", "1 to many", "A job can take and return multiple materials."),
            ("field_work_jobs -> return_forms", "1 to many", "A job can collect multiple return forms."),
            ("return_forms -> return_form_items", "1 to many", "Each return form lists returned materials."),
            ("workers -> payroll_entries", "1 to many", "A worker can have monthly payroll rows."),
            ("finance_requests -> source records", "polymorphic", "Finance approvals can point to inventory, field work, VAT, payroll, or manual expense sources."),
            ("accounting_connections -> accounting_connector_devices", "1 to many", "One Peachtree company can have registered finance-PC connector devices, but only one active sync lease at a time."),
            ("accounting_connections -> imported accounting tables", "1 to many", "Every imported account, customer, vendor, invoice, payment, journal entry, and balance belongs to one Peachtree company connection."),
            ("accounting_sync_runs -> accounting_sync_exceptions", "1 to many", "Each import run can produce exception rows for finance review and resolution."),
            ("users -> audit_logs", "1 to many", "Every protected mutation should be attributable to a user."),
        ],
        [2.1, 1.05, 3.35],
        font_size=7.4,
    )
    heading(doc, 2, "Data Migration From Current Mock State")
    add_table(
        doc,
        ["Current Source", "Target Tables", "Migration Notes"],
        [
            ("initialProducts", "product_categories, products", "Create categories first, then insert products with cost_price, sell_price, quantity_on_hand, and unit."),
            ("mockSales", "customers, sales, sale_items, inventory_movements", "Generate stable invoice numbers and preserve customer snapshots. Backfill movements only if historical stock needs auditing."),
            ("pumpCategories", "pump_categories, pump_models, pump_performance_points, pump_model_equipment", "Link equipment rows to products by productId or by normalized name matching where productId is missing."),
            ("mockFieldWork", "workers, field_work_jobs, field_work_workers, field_work_equipment, return_forms, return_form_items", "Split embedded worker/equipment/return forms into normalized child tables."),
            ("financepage local arrays", "finance_requests, budgets", "Seed as demo requests only if the team wants sample finance data."),
            ("payroll page local arrays", "workers, payroll_entries", "Consolidate duplicate payroll pages before migration."),
            ("AuthContext USERS", "users, roles", "Do not migrate demo passwords. Create real users through the selected auth system."),
        ],
        [1.6, 2.25, 2.65],
        font_size=7.4,
    )
    heading(doc, 2, "Database Rules and Constraints")
    add_bullets(
        doc,
        [
            "Use database transactions when posting a sale: insert sale, insert sale_items, decrement product stock, and insert inventory_movements together.",
            "Never calculate official profit only on the client; store sale item cost snapshots at sale time so historical profit is stable even if product costs change later.",
            "Use immutable or status-controlled posted sales; editing a posted sale should create adjustment records rather than silently changing history.",
            "Use decimal/numeric types for money. Avoid floating-point storage for ETB amounts.",
            "Enforce non-negative stock quantities unless explicit backorder/negative-stock policy is approved.",
            "Keep customer and product name snapshots on sale_items so old invoices still display correctly after master data changes.",
            "Track created_by, updated_by, created_at, and updated_at on financial and inventory-sensitive tables.",
            "Create audit_logs for product edits/deletes, sale posting, finance approval/rejection, field work deletion/completion, payroll changes, and VAT period closing.",
            "Add indexes for sale_date, customer_id, product_id, field_work status/end_date, finance status, and VAT period ranges.",
        ],
    )
    heading(doc, 2, "Backend and API Requirements")
    add_table(
        doc,
        ["API Area", "Required Endpoints or Behaviors"],
        [
            ("Auth/session", "Login/logout/session refresh or managed provider integration; current user endpoint; role and permission claims."),
            ("Products", "List/search/filter, create, update, soft-delete, stock adjustment, category management, image upload."),
            ("Sales/POS", "Quote totals, validate stock, post sale transaction, print invoice payload, void/adjust sale with audit."),
            ("Pump catalog", "CRUD pump categories, models, performance data, and package equipment linked to products."),
            ("Field work", "Create/edit/complete/delete jobs, assign workers, manage equipment, submit/review/approve return forms."),
            ("Finance", "Create requests, approve/reject, link to source entities, budget management, approval history."),
            ("Payroll", "Worker records, payroll periods, salary entries, approval/payment status."),
            ("VAT", "VAT transaction list, period summaries, close/reopen period with audit controls."),
            ("Reports", "Server-side aggregates by period, export CSV/PDF, role-aware report access."),
            ("Audit", "Query audit logs by entity, user, action, and date range."),
            ("Peachtree connector", "Register/revoke connector devices, heartbeat active finance PCs, start sync, receive read-only import batches, expose sync logs and exceptions."),
        ],
        [1.4, 5.1],
        font_size=7.8,
    )
    heading(doc, 2, "Peachtree Accounting Integration")
    add_callout(
        doc,
        "Planned integration",
        "The ERP should import accounting data from Peachtree Quantum 2010/2011 in read-only mode through a Windows finance-PC desktop connector. Finance controls connector and sync. Admin and manager can view all imported accounting data.",
        fill=WARNING_FILL,
    )
    add_table(
        doc,
        ["Integration Area", "Decision"],
        [
            ("Source system", "Peachtree Quantum 2010/2011."),
            ("Sync direction", "Read-only import from Peachtree into the ERP. The ERP must not write back to Peachtree in v1."),
            ("Connector location", "A registered Windows desktop connector running on an authorized finance PC with access to the Peachtree company data."),
            ("Timing", "Near real-time polling every 1-5 minutes, plus Sync Now for authorized finance users."),
            ("Imported scope", "GL plus AR/AP: chart of accounts, customers, vendors, invoices, receipts/payments, journal entries, and period balances."),
            ("Duplicate protection", "Only one active connector lease per Peachtree company; repeated batches deduplicate by source_record_id and checksum."),
            ("Failure handling", "Failed or unmapped rows are stored in accounting_sync_exceptions for finance review instead of being dropped."),
        ],
        [1.55, 4.95],
        font_size=7.7,
    )
    add_table(
        doc,
        ["Role", "Peachtree Accounting Access"],
        [
            ("Finance", "Configure connector, run Sync Now, pause/resume sync, view detailed imported records, and resolve sync exceptions."),
            ("Manager", "Admin and manager can view all imported accounting data, including dashboards, balances, invoices, payments, GL summaries, and AR/AP."),
            ("Admin", "Admin and manager can view all imported accounting data. Admin can also manage permissions, revoke connector devices, and view audit logs."),
            ("Storekeeper", "No Peachtree accounting access unless explicitly granted later."),
            ("Fieldwork", "No Peachtree accounting access unless explicitly granted later."),
        ],
        [1.2, 5.3],
        font_size=7.7,
    )
    heading(doc, 3, "Peachtree Connector APIs")
    add_table(
        doc,
        ["Endpoint", "Purpose"],
        [
            ("POST /api/accounting/connectors/register", "Register a finance-PC connector device and issue a one-time device token."),
            ("POST /api/accounting/connectors/heartbeat", "Report connector status, Peachtree version, company path, and active lease health."),
            ("POST /api/accounting/sync-runs/start", "Start a manual or scheduled read-only Peachtree import run."),
            ("POST /api/accounting/import-batch", "Upload normalized imported accounts, AR/AP records, GL entries, balances, and exception rows."),
            ("GET /api/accounting/dashboard", "Return manager/admin/finance accounting dashboards and balances."),
            ("GET /api/accounting/sync-runs", "List sync run history, row counts, durations, failures, and connector device names."),
            ("GET /api/accounting/exceptions", "List unresolved import exceptions for finance resolution."),
        ],
        [2.35, 4.15],
        font_size=7.6,
    )
    heading(doc, 2, "Suggested First Migration Milestone")
    add_numbers(
        doc,
        [
            "Create roles, users, product_categories, products, customers, sales, sale_items, inventory_movements, pump_categories, pump_models, pump_performance_points, and pump_model_equipment.",
            "Add an API layer and replace StoreContext seed arrays with API-backed loading and mutations.",
            "Implement transaction-safe POS posting with real stock validation.",
            "Add route guards that use real user permissions from the backend.",
            "Backfill mock data as seed data for local development only.",
        ],
    )


def add_business_rules(doc):
    heading(doc, 1, "11. Business Rules and Calculations")
    add_table(
        doc,
        ["Rule Area", "Current Calculation or Behavior", "Notes"],
        [
            ("Currency", "formatCurrency returns amount.toFixed(2) + ' ETB'.", "No locale-aware formatting or rounding policy beyond two decimals."),
            ("VAT", "VAT_RATE is 0.15. POS computes VAT amount as totalSell - totalSell / 1.15 when VAT is included.", "This implies entered prices are VAT-inclusive."),
            ("POS profit", "profit = totalSell - totalCost.", "Model-package cost is estimated as 70 percent of equipment price."),
            ("Inventory decrement", "addSale subtracts matching sale item quantities from products by productId.", "Synthetic model IDs do not match products and therefore do not decrement stock."),
            ("Low stock", "Dashboard flags products with quantity <= 2 and > 0; Inventory page counts quantity > 0 and < 5.", "Thresholds differ by page."),
            ("Out of stock", "quantity === 0.", "Used by dashboard and inventory status badges."),
            ("Field work overdue", "In-progress jobs are overdue when current date is after endDate.", "Uses date-fns parseISO and isAfter."),
            ("Field work duration", "differenceInDays(endDate, startDate).", "No inclusive-day adjustment."),
            ("Reports period", "Filters by comparing sale dates to current date for week/month/year/all.", "Mock data dates are March 2026."),
            ("Security dialog", "verifySecurityCode compares entered code with admin123.", "Client-visible; should not be treated as security in production."),
        ],
        [1.3, 3.35, 1.85],
        font_size=7.8,
    )


def add_ui_design(doc):
    heading(doc, 1, "12. UI and Design System")
    add_bullets(
        doc,
        [
            "The application uses a persistent left sidebar with icon navigation and a top header.",
            "shadcn/ui components provide buttons, cards, tables, dialogs, tabs, selects, popovers, calendars, toasts, sidebar primitives, and other controls.",
            "Tailwind CSS variables define the visual theme: warm primary orange, muted background, success/warning/info/destructive colors, and dark sidebar tokens.",
            "Fonts are imported from Google Fonts in src/index.css: Inter for body and Space Grotesk for headings.",
            "Dashboard cards use gradient utility classes defined in src/index.css.",
            "Print styles are used for invoice and report printing through browser print.",
        ],
    )
    add_callout(
        doc,
        "Brand metadata gap",
        "index.html still contains Lovable App title, Lovable Generated Project description, Lovable author, and TODO comments for metadata. This should be updated before deployment.",
        fill=WARNING_FILL,
    )


def add_quality_status(doc):
    heading(doc, 1, "13. Quality Status")
    add_table(
        doc,
        ["Check", "Result", "Details"],
        [
            ("npm run build", "Pass", "Vite built 3372 transformed modules. JS chunk warning: main bundle about 988.52 kB minified, 277.95 kB gzip."),
            ("npm run test", "Pass", "1 test file passed with 1 test. The test is only a placeholder true assertion."),
            ("npm run lint", "Fail", "3 errors and 11 warnings. Errors are in command.tsx, textarea.tsx, and tailwind.config.ts."),
            ("Git status", "Unavailable", "Folder is not a Git repository, so tracked changes cannot be reported."),
            ("Browser verification", "Not performed", "This documentation task did not start a dev server or manually exercise pages in browser."),
        ],
        [1.35, 1.0, 4.15],
        font_size=8.1,
    )
    heading(doc, 2, "Lint Errors")
    add_table(
        doc,
        ["File", "Rule", "Issue"],
        [
            ("src/components/ui/command.tsx", "@typescript-eslint/no-empty-object-type", "CommandDialogProps extends DialogProps with no members."),
            ("src/components/ui/textarea.tsx", "@typescript-eslint/no-empty-object-type", "TextareaProps extends textarea attributes with no members."),
            ("tailwind.config.ts", "@typescript-eslint/no-require-imports", "Uses require('tailwindcss-animate') in an ESM TypeScript config."),
        ],
        [2.25, 2.0, 2.25],
        font_size=7.9,
    )


def add_known_issues(doc):
    heading(doc, 1, "14. Known Issues and Risks")
    add_table(
        doc,
        ["Priority", "Issue", "Impact", "Recommended Fix"],
        [
            ("P0", "Role permissions are not enforced.", "Any logged-in user can access any routed page.", "Add protected route guard and filter sidebar nav by canAccess."),
            ("P0", "Hardcoded credentials and security code.", "Credentials are visible in client bundle; no real security.", "Move auth to backend or managed auth provider; hash passwords; add session/token handling."),
            ("P0", "No durable data storage.", "Sales, inventory edits, field work, and finance changes reset on refresh.", "Add database and API layer or local persistence for interim demo."),
            ("P1", "FinancePage import/file casing mismatch.", "Windows works, Linux deployment can fail.", "Rename src/pages/financepage.tsx to FinancePage.tsx or update import consistently."),
            ("P1", "VAT transaction total likely double-counts VAT.", "Tax reports can overstate total values.", "Define inclusive/exclusive pricing rules and adjust VATPage totals."),
            ("P1", "Model-based POS sales do not deduct inventory.", "Stock can become inaccurate for pump package sales.", "Link pump equipment to real product IDs and validate stock.",
            ),
            ("P1", "Pump detail edits do not persist.", "User sees success toast, but data changes are local only.", "Store pump data in context/backend and save updates."),
            ("P1", "Payroll pages exist but are unreachable.", "Feature appears unfinished and permissions reference a missing route.", "Consolidate payroll files and add route/sidebar entry if required."),
            ("P2", "Duplicate package manager lock files.", "Dependency drift risk between npm and bun workflows.", "Choose npm or bun and remove unused lock files after team decision."),
            ("P2", "Minimal test coverage.", "Business regressions will not be caught.", "Add unit and component tests for POS, VAT, permissions, inventory, field work, and reports."),
            ("P2", "Large bundle warning.", "Initial load may be heavier than needed.", "Code split large pages and chart modules."),
            ("P2", "Mojibake/corrupted glyphs in some source comments/text.", "Can appear unprofessional or render incorrectly.", "Normalize encoding and replace corrupted characters."),
        ],
        [0.6, 1.75, 1.95, 2.2],
        font_size=7.25,
        header_fill="FCE4E4",
    )


def add_unfinished_work(doc):
    heading(doc, 1, "15. Unfinished or Partially Implemented Work")
    add_table(
        doc,
        ["Area", "Evidence", "Completion Needed"],
        [
            ("Authorization", "canAccess and rolePermissions exist but are unused.", "Protect routes and navigation, add unauthorized page, test all roles."),
            ("Payroll", "payroll.tsx and payrollpage.tsx exist; /payroll is not routed.", "Pick one implementation, wire route/sidebar, connect finance/payroll requirements."),
            ("Finance integration", "Finance data is local hardcoded state.", "Connect to real cost sources: inventory purchases, field work expenses, VAT, payroll, and approvals."),
            ("Persistence", "StoreContext initializes from mock arrays every session.", "Add database, API, schema, migrations, validation, and error handling."),
            ("Pump product media", "Image fields exist, UI shows placeholders.", "Add real images or upload management for pump, controller, panel, and accessories."),
            ("Invoice component reuse", "PrintableInvoice component exists but POS duplicates invoice markup.", "Use a single PrintableInvoice component to avoid drift."),
            ("React Query", "QueryClientProvider exists but no queries are used.", "Either remove until needed or introduce API query/mutation layer."),
            ("Metadata", "index.html has Lovable title/description/TODO comments.", "Set real title, description, OG image, author, and favicon branding."),
            ("Testing", "Only placeholder test.", "Add meaningful automated coverage."),
        ],
        [1.35, 2.35, 2.8],
        font_size=7.8,
    )


def add_requirements(doc):
    heading(doc, 1, "16. Requirements")
    heading(doc, 2, "Current Functional Requirements Represented by the Prototype")
    add_bullets(
        doc,
        [
            "Users can sign in with demo role accounts and sign out.",
            "Managers can view business dashboard metrics and charts.",
            "Users can create POS sales, optionally include VAT, and print invoices.",
            "Inventory products can be searched, filtered, added, edited, and deleted.",
            "Pump categories and model details can be browsed; equipment lists can feed POS or field work.",
            "Field work records can be created, edited, completed, deleted, expanded, and supplemented with return forms.",
            "Finance users can approve/reject local request records and maintain local budget values.",
            "Reports can summarize sales, inventory, VAT, field work, and equipment usage.",
        ],
    )
    heading(doc, 2, "Production Functional Requirements")
    add_bullets(
        doc,
        [
            "Real user management with roles, permissions, password reset, account disabling, and audit trail.",
            "Durable product, sale, customer, field work, finance, VAT, payroll, and pump model storage.",
            "Stock reservation, validation, and reconciliation for individual items and pump packages.",
            "Invoice numbering policy, printable/exportable invoices, and immutable posted-sale records.",
            "Tax/VAT logic with clear inclusive/exclusive pricing policy and period closing.",
            "Approval workflows for inventory purchases, expenses, payroll, VAT payments, and field work costs.",
            "Data export/import for reports, inventory, finance, and audit purposes.",
            "Role-specific dashboards and navigation visibility.",
        ],
    )
    heading(doc, 2, "Nonfunctional Requirements")
    add_table(
        doc,
        ["Category", "Requirement"],
        [
            ("Security", "No secrets in client code; enforce backend authorization; HTTPS; secure sessions; audit sensitive actions."),
            ("Reliability", "Database backups, validation, error boundaries, network error handling, and recovery from failed saves."),
            ("Data integrity", "Transactions for sale creation and inventory decrement; immutable audit records for financial actions."),
            ("Performance", "Code splitting, bundle monitoring, efficient tables for larger inventory/sales histories."),
            ("Accessibility", "Keyboard navigation, focus states, form labels, sufficient contrast, and printable document checks."),
            ("Maintainability", "Consolidated duplicate pages, clear domain services, typed API clients, and tests for business rules."),
            ("Deployment", "Environment-specific config, CI checks, static hosting or full-stack deployment, rollback strategy."),
        ],
        [1.35, 5.15],
        font_size=8.1,
    )


def add_roadmap(doc):
    heading(doc, 1, "17. Recommended Roadmap")
    add_table(
        doc,
        ["Phase", "Goal", "Key Work"],
        [
            ("1. Stabilize prototype", "Remove obvious blockers and inconsistencies.", "Fix lint errors, case mismatch, metadata, payroll routing decision, invoice duplication, mojibake text, and VAT total display."),
            ("2. Enforce access", "Make role behavior real.", "Add ProtectedRoute, unauthorized page, sidebar filtering, role redirect, and tests for each demo role."),
            ("3. Add persistence", "Stop data loss on refresh.", "Design schema and backend/API or temporary local persistence; migrate products, sales, field work, pump models, finance, VAT, and payroll."),
            ("4. Peachtree read-only import", "Connect accounting without manual export/import.", "Discover Peachtree Quantum 2010/2011 data access, build finance-PC connector, import GL plus AR/AP, enforce that finance controls connector and sync, and allow admin/manager full visibility."),
            ("5. Harden business rules", "Make accounting and inventory reliable.", "Define VAT policy, package stock linkage, sale posting workflow, stock reconciliation, cost/profit policy, and return material handling."),
            ("6. Build QA coverage", "Reduce regression risk.", "Add Vitest unit tests, Testing Library component tests, and browser smoke tests for core flows."),
            ("7. Production readiness", "Prepare for real deployment.", "Authentication provider, logging, backups, CI/CD, environment config, bundle splitting, accessibility review, and data export."),
        ],
        [1.25, 1.85, 3.4],
        font_size=7.9,
    )


def add_maintenance_guide(doc):
    heading(doc, 1, "18. Maintenance Guide")
    heading(doc, 2, "Adding a New Page")
    add_numbers(
        doc,
        [
            "Create the page under src/pages using the existing component style.",
            "Import it in src/App.tsx and add a Route.",
            "Add a nav item in src/components/AppSidebar.tsx if it should appear in the sidebar.",
            "Update rolePermissions in AuthContext and ensure route guards enforce it.",
            "Add tests for route rendering and role visibility.",
        ],
    )
    heading(doc, 2, "Adding a Product")
    add_numbers(
        doc,
        [
            "Add the product through InventoryPage for runtime testing or update initialProducts in src/lib/data.ts for seed data.",
            "Use an existing category or add a new value to PRODUCT_CATEGORIES.",
            "If the product is part of a pump package, link the pump equipment item with a productId and update POS model-sale stock logic.",
            "Verify costPrice, sellPrice, quantity, and unit are valid positive values.",
        ],
    )
    heading(doc, 2, "Adding a Pump Model")
    add_numbers(
        doc,
        [
            "Add a model object in src/lib/pump-data.ts under the appropriate PumpCategory.",
            "Include performanceData and equipment items.",
            "Confirm PumpProductsPage shows the model and PumpDetailPage loads the detail route.",
            "Confirm the Sell This Model flow loads the correct equipment in POS.",
        ],
    )
    heading(doc, 2, "Testing Priorities")
    add_bullets(
        doc,
        [
            "POS sale creation, VAT calculations, customer validation, manual product stock decrement, and model package stock logic.",
            "Inventory add/edit/delete, search, filtering, low stock, and security dialog behavior.",
            "Role permission enforcement once route guards are added.",
            "Field work creation, return forms, overdue detection, completion, and payment summaries.",
            "Report totals matching source data and period filters.",
            "VAT reports matching the chosen inclusive/exclusive tax policy.",
        ],
    )


def add_appendices(doc):
    heading(doc, 1, "19. Appendices")
    heading(doc, 2, "A. Dependency Groups")
    add_table(
        doc,
        ["Group", "Packages"],
        [
            ("Core", "react, react-dom, vite, typescript, @vitejs/plugin-react-swc"),
            ("Routing/state", "react-router-dom, @tanstack/react-query"),
            ("UI", "Radix UI packages, shadcn/ui generated components, lucide-react, sonner"),
            ("Styling", "tailwindcss, tailwindcss-animate, autoprefixer, postcss, class-variance-authority, clsx, tailwind-merge"),
            ("Charts/forms/date", "recharts, react-hook-form, zod, date-fns, react-day-picker"),
            ("Testing/linting", "vitest, jsdom, @testing-library/react, @testing-library/jest-dom, eslint, typescript-eslint"),
        ],
        [1.35, 5.15],
        font_size=8,
    )
    heading(doc, 2, "B. Files Worth Fixing First")
    add_bullets(
        doc,
        [
            "src/App.tsx: import casing, route guards, payroll route decision.",
            "src/context/AuthContext.tsx: hardcoded credentials, permissions enforcement, memo dependencies.",
            "src/context/StoreContext.tsx: persistence boundary, stock updates for pump packages.",
            "src/pages/POSPage.tsx: VAT policy, model package product linkage, invoice component reuse.",
            "src/pages/VATPage.tsx: transaction total calculation.",
            "src/pages/financepage.tsx: casing, persistence, business integration.",
            "src/pages/payroll.tsx and src/pages/payrollpage.tsx: duplicate/unrouted feature.",
            "src/components/ui/command.tsx, src/components/ui/textarea.tsx, tailwind.config.ts: lint errors.",
            "index.html: production metadata.",
        ],
    )
    heading(doc, 2, "C. Documentation Assumptions")
    add_bullets(
        doc,
        [
            "No internet lookup was needed or used for project-specific code facts.",
            "The documentation is based on the local files present in the workspace on 2026-06-13.",
            "Because the folder is not a Git repository, no commit history, branch, or diff context was available.",
            "The application was not manually exercised through the browser during this documentation task; command-line checks were run instead.",
        ],
    )


def build():
    doc = Document()
    section = doc.sections[0]
    section.page_width = Inches(8.5)
    section.page_height = Inches(11)
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)
    configure_styles(doc)
    add_running_header_footer(doc)

    add_title_page(doc)
    add_static_toc(doc)
    add_executive_summary(doc)
    add_project_identity(doc)
    add_technology_stack(doc)
    add_repository_structure(doc)
    add_architecture(doc)
    add_setup_commands(doc)
    add_auth_access(doc)
    add_feature_reference(doc)
    add_data_model(doc)
    add_database_plan(doc)
    add_business_rules(doc)
    add_ui_design(doc)
    add_quality_status(doc)
    add_known_issues(doc)
    add_unfinished_work(doc)
    add_requirements(doc)
    add_roadmap(doc)
    add_maintenance_guide(doc)
    add_appendices(doc)

    doc.core_properties.title = "SolarPump Management System Project Documentation"
    doc.core_properties.subject = "Technical, product, feature, requirements, and implementation reference"
    doc.core_properties.author = "Codex"
    doc.core_properties.keywords = "SolarPump, React, Vite, TypeScript, documentation, requirements"
    doc.core_properties.comments = "Generated from local source review and command-line checks."
    doc.core_properties.created = datetime(2026, 6, 13, 0, 0, 0)
    doc.save(OUT)
    print(OUT)


if __name__ == "__main__":
    build()
