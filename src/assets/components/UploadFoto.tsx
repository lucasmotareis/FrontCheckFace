import React, { useState, type ChangeEvent,  } from "react";
import axios from "axios";

type Pessoa = {
  nome_pasta: string;
  distancia: number;
  html: string;
};



const UploadFoto: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [imagem, setImagem] = useState<string | null>(null);
  const [resultados, setResultados] = useState<Pessoa[]>([]);
  const [erro, setErro] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const enviarDados = async () => {
    if (!file) {
      alert("Selecione uma foto primeiro!");
      return;
    }

    setErro("");
    setLoading(true);
    setResultados([]);

    const formData = new FormData();
    formData.append("foto", file); // Atenção: use o nome que o backend espera

    try {
      const res = await axios.post("http://127.0.0.1:5000/reconhecimento", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const data = res.data;

      if (data.erro) {
        setErro(data.erro);
        setLoading(false);
        return;
      }

      if (!data.resultado || data.resultado.length === 0) {
        setErro("Nenhum rosto reconhecido.");
        setLoading(false);
        return;
      }

      setResultados(data.resultado);
    } catch (error) {
      console.error("Erro ao enviar dados:", error);
      setErro("Erro ao enviar a imagem.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setImagem(URL.createObjectURL(selectedFile));
      setErro("");
      setResultados([]);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: 600, margin: "auto", fontFamily: "Arial, sans-serif" }}>
      <h2>Envie sua foto</h2>
      <input type="file" accept="image/*" onChange={handleChange} />

      {imagem && (
        <div style={{ marginTop: "20px" }}>
          <img
            src={imagem}
            alt="Pré-visualização"
            style={{ maxWidth: "300px", borderRadius: "8px" }}
          />
        </div>
      )}

      <button onClick={enviarDados} disabled={loading} style={{ marginTop: 20 }}>
        {loading ? "Processando..." : "Enviar"}
      </button>

      {erro && (
        <p style={{ color: "red", marginTop: 20 }}>
          {erro}
        </p>
      )}
        {resultados.length > 0 && resultados.map((item, idx) => (
          <div key={idx} style={{ marginBottom: "40px" }}>
            <h2>{item.nome_pasta} — Distância: {item.distancia.toFixed(2)}</h2>
            <iframe
              srcDoc={item.html}
              style={{ width: "100%", height: "500px", border: "1px solid #ccc" }}
              title={item.nome_pasta}
            />
          </div>
        ))}

       
    </div>
  );
};

export default UploadFoto;
