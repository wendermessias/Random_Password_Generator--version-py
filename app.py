import streamlit as st
import random
import string
import re
import urllib.parse

# --- CONFIGURAÇÃO DA PÁGINA ---
st.set_page_config(page_title="Password Generator", page_icon="🔐", layout="centered")


# --- LÓGICA DO GERADOR ---
def get_strength(password):
    if not password:
        return 0, "", "#000"

    strength = 0
    if re.search(r'[a-z]', password): strength += 1
    if re.search(r'[A-Z]', password): strength += 1
    if re.search(r'[0-9]', password): strength += 1
    if re.search(r'[!-\$^+]', password): strength += 1
    if len(password) >= 8: strength += 1

    if len(password) < 6 or strength < 2:
        return 0.33, "Senha fraca", "red"
    elif len(password) < 10 or strength < 4:
        return 0.66, "Senha média", "orange"
    else:
        return 1.0, "Senha forte", "green"


def generate_password(length, use_low, use_upp, use_num, use_sym, use_spa, no_dup):
    chars = ""
    if use_low: chars += string.ascii_lowercase
    if use_upp: chars += string.ascii_uppercase
    if use_num: chars += string.digits
    if use_sym: chars += "!-$^+"
    if use_spa: chars += " "

    if not chars:
        return ""

    password = ""
    if no_dup and length > len(chars):
        length = len(chars)

    while len(password) < length:
        char = random.choice(chars)
        if no_dup and char in password:
            continue
        password += char
    return password


# --- ESTILIZAÇÃO (CSS UNIFICADO) ---
st.markdown(f"""
<style>
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600&display=swap');

    .stApp {{ background-color: #121212; font-family: 'Poppins', sans-serif; }}

    .main-card {{
        background-color: #000000;
        border: 2px solid #ffffff;
        border-radius: 8px;
        padding: 30px;
        box-shadow: rgba(50, 50, 93, 0.25) 0px 50px 100px -20px;
        color: #FFFFFD;
        margin-bottom: 20px;
    }}

    .custom-title {{
        font-weight: 600; font-size: 1.5rem; text-align: center;
        padding-bottom: 1rem; border-bottom: 1px solid #858bb2;
        color: #CF73FE; margin-bottom: 25px;
    }}

    /* Alerta de Protocolo de Risco */
    .risk-alert {{
        color: #ff4b4b;
        font-size: 0.8rem;
        text-align: center;
        margin-top: 20px;
        margin-bottom: 5px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }}

    /* Botão de WhatsApp */
    .whatsapp-btn {{
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #25D366;
        color: white !important;
        padding: 12px;
        border-radius: 5px;
        text-decoration: none;
        font-weight: bold;
        transition: 0.3s;
        border: none;
    }}
    .whatsapp-btn:hover {{
        background-color: #128C7E;
        box-shadow: 0px 0px 15px #25D366;
    }}

    /* Estilo dos Botões do Streamlit (Gerar) */
    div.stButton > button {{
        width: 100%; background-color: #C242FF !important;
        color: white !important; border: none !important; 
        border-radius: 5px !important; text-transform: uppercase !important; 
        font-weight: bold !important; box-shadow: 3px 4px 1px 0px #2F0B55;
    }}

    .footer-link {{ text-decoration: none; color: #ffffff; text-shadow: 0px 0px 10px #CF73FE; font-weight: bold; }}
    .stProgress > div > div > div > div {{ background-color: #CF73FE; }}
</style>
""", unsafe_allow_html=True)

# --- INTERFACE PRINCIPAL ---
st.markdown('<div class="main-card">', unsafe_allow_html=True)
st.markdown('<p class="custom-title">Password Generator</p>', unsafe_allow_html=True)

if 'generated_password' not in st.session_state:
    st.session_state.generated_password = ""

# Campo para nome do App
app_name = st.text_input("For which app is this password?", placeholder="Ex: GitHub, Instagram...")

if st.session_state.generated_password:
    app_label = app_name if app_name else "App não especificado"
    display_text = f"{app_label}\nSenha: {st.session_state.generated_password}"

    # Bloco de código da senha
    st.code(display_text, language=None)

    # Medidor de força
    val, label, color = get_strength(st.session_state.generated_password)
    st.markdown(f"Strength: <span style='color:{color}; font-weight:bold;'>{label}</span>", unsafe_allow_html=True)
    st.progress(val)

    # --- ALERTA E BOTÃO WHATSAPP ---
    st.markdown(
        '<p class="risk-alert">⚠️ Protocolo de Risco: O desenvolvedor não se responsabiliza pelo vazamento de dados via compartilhamento.</p>',
        unsafe_allow_html=True)

    msg_whatsapp = urllib.parse.quote(
        f"*Gerador de Senhas*\n\n*App:* {app_label}\n*Senha:* `{st.session_state.generated_password}`")
    whatsapp_url = f"https://wa.me/?text={msg_whatsapp}"

    st.markdown(f'<a href="{whatsapp_url}" target="_blank" class="whatsapp-btn">Partilhar no WhatsApp 💬</a>',
                unsafe_allow_html=True)

else:
    st.info("Fill in the options below and click Generate.")

st.markdown("<br><hr><br>", unsafe_allow_html=True)

# --- CONFIGURAÇÕES DE SENHA ---
length = st.slider("Password Length", 4, 37, 12)

col_check1, col_check2 = st.columns(2)
with col_check1:
    low = st.checkbox("Lowercase (a-z)", value=True)
    upp = st.checkbox("Uppercase (A-Z)", value=True)
    num = st.checkbox("Numbers (0-9)", value=True)
with col_check2:
    sym = st.checkbox("Symbols (!-$^+)", value=True)
    exc = st.checkbox("Exclude Duplicate")
    spa = st.checkbox("Include Spaces")

st.markdown("<br>", unsafe_allow_html=True)

# Botão Gerar Centralizado
col_btn1, col_btn2, col_btn3 = st.columns([1, 2, 1])
with col_btn2:
    if st.button("Generate Password"):
        st.session_state.generated_password = generate_password(length, low, upp, num, sym, spa, exc)
        st.rerun()

st.markdown('</div>', unsafe_allow_html=True)

# --- RODAPÉ ---
st.markdown(
    f'<div style="text-align: center; color: #FFFFFD; font-size: 0.8rem; margin-top: 20px;">'
    f'© 2025 all rights reserved to <a class="footer-link" href="https://github.com/wendermessias" target="_blank">WENDER MESSIAS</a>'
    f'</div>',
    unsafe_allow_html=True
)