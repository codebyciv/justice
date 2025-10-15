const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

// Configuração do MongoDB
const mongoURI = process.env.MONGO_URI || 'mongodb+srv://<db_username>:<db_password>@cluster0.c9dokj.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

// Conectar ao MongoDB
mongoose.connect(mongoURI)
  .then(() => console.log('Conectado ao MongoDB'))
  .catch(err => console.error('Erro ao conectar ao MongoDB:', err));

// Definir o modelo de dados para visitantes
const visitorSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  userAgent: String,
  ipAddress: String
});

const Visitor = mongoose.model('Visitor', visitorSchema);

// Middleware para processar JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos
app.use(express.static(path.join(__dirname)));

// Rota para a página inicial
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Rota para registrar visitantes
app.post('/registrar', async (req, res) => {
  try {
    // Obter o IP do visitante
    const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    
    // Criar novo registro de visitante
    const visitor = new Visitor({
      userAgent: req.headers['user-agent'],
      ipAddress: ipAddress
    });
    
    // Salvar no banco de dados
    await visitor.save();
    
    // Responder com sucesso
    res.json({ success: true });
  } catch (error) {
    console.error('Erro ao registrar visitante:', error);
    res.status(500).json({ success: false, error: 'Erro ao registrar visitante' });
  }
});

// Rota para obter visitantes (protegida)
app.get('/visitantes', async (req, res) => {
  try {
    const visitors = await Visitor.find().sort({ timestamp: -1 });
    res.json(visitors);
  } catch (error) {
    console.error('Erro ao buscar visitantes:', error);
    res.status(500).json({ error: 'Erro ao buscar visitantes' });
  }
});

// Iniciar o servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});