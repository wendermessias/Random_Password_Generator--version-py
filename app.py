import streamlit as st
import random
import string
import re
import urllib.parse

# --- CONFIGURAÇÃO DA PÁGINA ---
st.set_page_config(page_title="Password Generator", page_icon="🔐", layout="centered")

def local_css(file_name):
    with open(file_name) as f:
        st.markdown(f"<style>{f.read()}</style>", unsafe_allow_html=True)

local_css("style2.css")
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


st.markdown('<p class="custom-title">Password Generator</p>', unsafe_allow_html=True)

if 'generated_password' not in st.session_state:
    st.session_state.generated_password = ""

# Campo para nome do App
app_name = st.text_input("Para qual aplicativo é essa senha?", placeholder="Ex: GitHub, Instagram...")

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
    f'<div style="text-align: center; color: #FFFFFD; margin-top: 20px;">'
    f'© 2025 all rights reserved to <a class="footer-link" href="https://github.com/wendermessias" target="_blank">WENDER MESSIAS</a>'
    f'</div>',
    unsafe_allow_html=True
)