// 1. Importações
require('dotenv').config(); // Carrega as variáveis do .env
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// 2. Configurações do App
const app = express();
app.use(express.json()); // Permite que o Express entenda JSON
app.use(cors()); // Permite que outras origens (nosso app) acessem a API

// 3. Conexão com o MongoDB Atlas
const MONGODB_URI = process.env.MONGODB_URI;

mongoose.connect(MONGODB_URI)
    .then(() => {
        console.log('✅ Conectado ao MongoDB Atlas!');
    })
    .catch((error) => {
        console.error('❌ Erro ao conectar ao MongoDB:', error.message);
    });

// 4. (Opcional) Criar um "Model"
// Isso define como os dados serão guardados no banco.
// Ex: Vamos criar um model de "Tarefas"
const TarefaSchema = new mongoose.Schema({
    titulo: String,
    concluida: Boolean,
});
const Tarefa = mongoose.model('Tarefa', TarefaSchema); // 'Tarefa' será o nome da "collection" no Mongo

// 5. Criar as Rotas (Endpoints) da API

// Rota para LER (GET) todas as tarefas
app.get('/tarefas', async (req, res) => {
    try {
        const tarefas = await Tarefa.find(); // Encontra todas as tarefas
        res.json(tarefas);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Rota para CRIAR (POST) uma nova tarefa
app.post('/tarefas', async (req, res) => {
    const novaTarefa = new Tarefa({
        titulo: req.body.titulo,
        concluida: req.body.concluida || false,
    });

    try {
        const tarefaSalva = await novaTarefa.save();
        res.status(201).json(tarefaSalva);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Rota para ATUALIZAR (PATCH) uma tarefa (ex: marcar como concluída)
// PATCH é usado para atualizações parciais (ex: mudar só o status)
app.patch('/tarefas/:id', async (req, res) => {
    const { id } = req.params; // Pega o ID da URL
    const { concluida } = req.body; // Pega o novo status (true ou false) do corpo da requisição

    try {
        // Encontra a tarefa pelo ID e atualiza SÓ o campo 'concluida'
        const tarefaAtualizada = await Tarefa.findByIdAndUpdate(
            id, 
            { concluida: concluida }, 
            { new: true } // {new: true} faz com que a API retorne o documento já atualizado
        );

        if (!tarefaAtualizada) {
            return res.status(404).json({ message: 'Tarefa não encontrada' });
        }
        
        res.json(tarefaAtualizada); // Retorna a tarefa atualizada
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});


// Rota para DELETAR (DELETE) uma tarefa
app.delete('/tarefas/:id', async (req, res) => {
    const { id } = req.params; // Pega o ID da URL

    try {
        const tarefaDeletada = await Tarefa.findByIdAndDelete(id);

        if (!tarefaDeletada) {
            return res.status(404).json({ message: 'Tarefa não encontrada' });
        }

        res.json({ message: 'Tarefa deletada com sucesso!' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 6. Iniciar o Servidor
const PORT = 3000; // Define a porta
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
});