const express = require('express')
const app = express()
const port = 3000

app.use(express.json())

const DATA_FILE = 'alunos.json'

// Leitura dos dados
function lerDados() {
  if (!fs.existsSync(DATA_FILE)) return []
  return JSON.parse(fs.readFileSync(DATA_FILE))
}

// Escrita dos dados
function salvarDados(dados) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(dados, null, 2))
}

app.get('/', (req, res) => {
  res.send('API de cadastro de Alunos')
})

// POST - Adicionar aluno
app.post('/alunos', (req, res) => {
  const { RA, Nome, Turma } = req.body
  const alunos = lerDados()

  if (alunos.some(a => a.RA === RA)) {
    return res.status(400).json({ erro: 'RA já existe.' })
  }

  alunos.push({ RA, Nome, Turma, Cursos: [] })
  salvarDados(alunos)
  res.status(201).json({ mensagem: 'Aluno cadastrado.' })
})

// POST - Adicionar curso
app.post('/alunos/:ra/cursos', (req, res) => {
  const ra = parseInt(req.params.ra)
  const { curso } = req.body
  const alunos = lerDados()
  const aluno = alunos.find(a => a.RA === ra)

  if (!aluno) return res.status(404).json({ erro: 'Aluno não encontrado.' })

  aluno.Cursos.push(curso)
  salvarDados(alunos)
  res.json({ mensagem: 'Curso adicionado.' })
})

// PUT - Atualizar aluno
app.put('/alunos/:ra', (req, res) => {
  const ra = parseInt(req.params.ra)
  const { Nome, Turma } = req.body
  const alunos = lerDados()
  const aluno = alunos.find(a => a.RA === ra)

  if (!aluno) return res.status(404).json({ erro: 'Aluno não encontrado.' })

  aluno.Nome = Nome
  aluno.Turma = Turma
  salvarDados(alunos)
  res.json({ mensagem: 'Aluno atualizado.' })
})

// PUT - Atualizar curso
app.put('/alunos/:ra/cursos', (req, res) => {
  const ra = parseInt(req.params.ra)
  const { cursoAntigo, cursoNovo } = req.body
  const alunos = lerDados()
  const aluno = alunos.find(a => a.RA === ra)

  if (!aluno) return res.status(404).json({ erro: 'Aluno não encontrado.' })

  const index = aluno.Cursos.indexOf(cursoAntigo)
  if (index === -1) return res.status(404).json({ erro: 'Curso não encontrado.' })

  aluno.Cursos[index] = cursoNovo
  salvarDados(alunos)
  res.json({ mensagem: 'Curso atualizado.' })
})

// DELETE - Remover aluno
app.delete('/alunos/:ra', (req, res) => {
  const ra = parseInt(req.params.ra)
  let alunos = lerDados()
  const inicial = alunos.length

  alunos = alunos.filter(a => a.RA !== ra)

  if (alunos.length === inicial) return res.status(404).json({ erro: 'Aluno não encontrado.' })

  salvarDados(alunos)
  res.json({ mensagem: 'Aluno removido.' })
})

// DELETE - Remover curso
app.delete('/alunos/:ra/cursos', (req, res) => {
  const ra = parseInt(req.params.ra)
  const { curso } = req.body
  const alunos = lerDados()
  const aluno = alunos.find(a => a.RA === ra)

  if (!aluno) return res.status(404).json({ erro: 'Aluno não encontrado.' })

  const index = aluno.Cursos.indexOf(curso)
  if (index === -1) return res.status(404).json({ erro: 'Curso não encontrado.' })

  aluno.Cursos.splice(index, 1)
  salvarDados(alunos)
  res.json({ mensagem: 'Curso removido.' })
})

// GET - Listar todos os alunos (RA, Nome, Turma)
app.get('/alunos', (req, res) => {
  const alunos = lerDados()
  const lista = alunos.map(({ RA, Nome, Turma }) => ({ RA, Nome, Turma }))
  res.json(lista)
})

// GET - Buscar aluno por RA (Nome, Turma, Cursos)
app.get('/alunos/:ra', (req, res) => {
  const ra = parseInt(req.params.ra)
  const alunos = lerDados()
  const aluno = alunos.find(a => a.RA === ra)

  if (!aluno) return res.status(404).json({ erro: 'Aluno não encontrado.' })

  res.json({ Nome: aluno.Nome, Turma: aluno.Turma, Cursos: aluno.Cursos })
})

//Iniciar um servidor
app.listen(port, () => {
  console.log ('API rodando em http://localhost:3000')
  })
