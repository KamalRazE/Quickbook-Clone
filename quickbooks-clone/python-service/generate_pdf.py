from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors
import io

styles = getSampleStyleSheet()

def build_table(data):
    return Table(data, colWidths=[300, 150])

def generate_pnl(data):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    elements = [Paragraph(f"P&L: {data['period']['start']} to {data['period']['end']}", styles['Title']), Spacer(1, 12)]

    table_data = [
        ["Revenue", f"${data['revenue']:,}"],
        ["COGS", f"${data['cogs']:,}"],
        ["Gross Profit", f"${data['grossProfit']:,}"],
        ["Operating Expenses", f"${data['operatingExpenses']:,}"],
        ["Net Income", f"${data['netIncome']:,}"]
    ]
    elements.append(build_table(table_data))
    doc.build(elements)
    buffer.seek(0)
    return buffer

def generate_bs(data):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    elements = [Paragraph(f"Balance Sheet – {data['asOf']}", styles['Title']), Spacer(1, 12)]

    table_data = [
        ["Cash", f"${data['cash']:,}"],
        ["Accounts Receivable", f"${data['accountsReceivable']:,}"],
        ["Total Assets", f"${data['totalAssets']:,}"],
        ["Equity", f"${data['equity']:,}"]
    ]
    elements.append(build_table(table_data))
    doc.build(elements)
    buffer.seek(0)
    return buffer