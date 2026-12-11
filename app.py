import base64
from pathlib import Path

import streamlit as st

st.set_page_config(page_title="Gerador de Senhas", page_icon="🔐", layout="wide")

PASTA_PROJETO = Path(__file__).resolve().parent
PASTA_WEB = PASTA_PROJETO / "web"


def carregar_interface():
    documento = (PASTA_WEB / "index.html").read_text(encoding="utf-8")
    css = (PASTA_WEB / "app.css").read_text(encoding="utf-8")
    javascript = "\n".join(
        (PASTA_WEB / arquivo).read_text(encoding="utf-8")
        for arquivo in ("password-tools.js", "interface.js")
    )
    assinatura = base64.b64encode((PASTA_WEB / "assinatura-messias-dev.svg").read_bytes()).decode("ascii")
    conteudo = documento.partition("<body>")[2].partition("</body>")[0]
    conteudo = conteudo.replace("/*__SIGNATURE__*/", assinatura).replace("//__APP_JS__", javascript)
    return f"<style>{css}</style>{conteudo}"


st.html(carregar_interface(), unsafe_allow_javascript=True)
