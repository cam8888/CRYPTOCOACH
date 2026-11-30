import streamlit as st

conn = st.connection("supabase", type="sql")
utilisateurs = conn.query("select * from users;", ttl=0)

st.write("Connexion réussie !")
st.write(utilisateurs)