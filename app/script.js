const baseURL = "http://localhost:5984/meubanco";
const username = "admin";
const password = "senhaSegura";
const authHeader = "Basic " + btoa(username + ":" + password);

async function criarBanco() {
  await fetch(baseURL, {
    method: "PUT",
    headers: {
      "Authorization": authHeader
    }
  }).catch(() => {});
}

async function inicializar() {
  await criarBanco();
  listar();
}
inicializar();

async function criar() {
  const nome = document.getElementById("nome").value;
  const idade = document.getElementById("idade").value;
  const profissao = document.getElementById("profissao").value;
  const perfil = document.getElementById("perfil").value;

  if (!nome || !idade || !profissao || !perfil) return alert("Preencha todos os campos!");

  await fetch(baseURL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": authHeader
    },
    body: JSON.stringify({ nome, idade, profissao, perfil_tecnico: perfil })
  });

  document.getElementById("nome").value = "";
  document.getElementById("idade").value = "";
  document.getElementById("profissao").value = "";
  document.getElementById("perfil").value = "";

  listar();
}

async function listar() {
  try {
    const res = await fetch(`${baseURL}/_all_docs?include_docs=true`, {
      headers: {
        "Authorization": authHeader
      }
    });
    if (!res.ok) {
      throw new Error("Banco não encontrado ou erro na requisição.");
    }
    const data = await res.json();
    const lista = document.getElementById("lista");
    lista.innerHTML = "";
    if (Array.isArray(data.rows)) {
      data.rows.forEach(row => {
        if (row.doc && row.doc.nome) {
          const li = document.createElement("li");
          li.textContent = row.doc.nome;
          const btnDel = document.createElement("button");
          btnDel.textContent = "Deletar";
          btnDel.onclick = () => deletar(row.doc._id, row.doc._rev);
          li.appendChild(btnDel);
          lista.appendChild(li);
        }
      });
    }
  } catch (err) {
    const lista = document.getElementById("lista");
    lista.innerHTML = `<li>Erro ao listar: ${err.message}</li>`;
  }

async function deletar(id, rev) {
  await fetch(`${baseURL}/${id}?rev=${rev}`, {
    method: "DELETE",
    headers: {
      "Authorization": authHeader
    }
  });
  listar();
}
}