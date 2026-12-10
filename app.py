import base64
from pathlib import Path

import streamlit as st

st.set_page_config(page_title="Gerador de Senhas", page_icon="🔐", layout="centered")

PASTA_PROJETO = Path(__file__).resolve().parent
PASTA_WEB = PASTA_PROJETO / "web"


def carregar_interface():
    html = (PASTA_WEB / "index.html").read_text(encoding="utf-8")
    css = (PASTA_WEB / "app.css").read_text(encoding="utf-8")
    javascript = "\n".join(
        (PASTA_WEB / arquivo).read_text(encoding="utf-8")
        for arquivo in ("password-tools.js", "interface.js")
    )
    assinatura = base64.b64encode((PASTA_WEB / "assinatura-messias-dev.svg").read_bytes()).decode("ascii")
    return (
        html.replace("/*__APP_CSS__*/", css)
        .replace("//__APP_JS__", javascript)
        .replace("/*__SIGNATURE__*/", assinatura)
    )


st.markdown(
    """
    <style>
      .portfolio-title {
        margin: 0.35rem 0 0.55rem;
        padding: 0 !important;
        text-align: center;
        white-space: nowrap;
        font-size: clamp(1.25rem, 5vw, 2rem);
        line-height: 1.2;
      }
      .portfolio-caption {
        margin: 0 auto 1.6rem;
        color: #9b9aa6;
        text-align: center;
        font-size: 0.9rem;
        line-height: 1.5;
      }
      @media (max-width: 520px) {
        .portfolio-title { font-size: clamp(1.15rem, 5.2vw, 1.45rem); }
        .portfolio-caption { margin-bottom: 1.25rem; }
      }
    </style>
    <h1 class="portfolio-title">Gerador de senhas</h1>
    <p class="portfolio-caption">Crie senhas, frases-senha ou PINs com geração aleatória feita no seu navegador.</p>
    """,
    unsafe_allow_html=True,
)
st.components.v1.html(carregar_interface(), height=1120, scrolling=True)
