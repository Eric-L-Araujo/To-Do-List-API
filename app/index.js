import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Button, FlatList, TextInput, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import axios from 'axios';
import { SafeAreaView } from 'react-native-safe-area-context';

// ❗️ MUITO IMPORTANTE: Troque pelo IP local do seu computador!
const API_URL = 'http://192.168.1.6:3000'; // Exemplo: 'http://192.168.1.10:3000'

export default function App() {
  const [tarefas, setTarefas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [novoTitulo, setNovoTitulo] = useState('');

  // Função para buscar as tarefas na API
  const fetchTarefas = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/tarefas`);
      setTarefas(response.data);
    } catch (error) {
      console.error('Erro ao buscar tarefas:', error);
      alert('Não foi possível carregar as tarefas.');
    } finally {
      setLoading(false);
    }
  };

  // Função para criar uma nova tarefa
  const adicionarTarefa = async () => {
    if (novoTitulo === '') return; // Não adiciona se estiver vazio

    try {
      const novaTarefa = {
        titulo: novoTitulo,
        concluida: false,
      };
      await axios.post(`${API_URL}/tarefas`, novaTarefa);
      setNovoTitulo(''); // Limpa o campo de texto
      fetchTarefas(); // Atualiza a lista de tarefas
    } catch (error) {
      console.error('Erro ao adicionar tarefa:', error);
      alert('Não foi possível adicionar a tarefa.');
    }
  };


  // NOVO! Função para ATUALIZAR (toggle) o status da tarefa
  const toggleTarefa = async (id, statusAtual) => {
    try {
      // Chama a nossa nova rota PATCH
      await axios.patch(`${API_URL}/tarefas/${id}`, {
        concluida: !statusAtual // Envia o status OPOSTO
      });
      fetchTarefas(); // Recarrega a lista
    } catch (error) {
      console.error('Erro ao atualizar tarefa:', error);
      alert('Não foi possível atualizar a tarefa.');
    }
  };

  // NOVO! Função para DELETAR uma tarefa
  const deletarTarefa = (id) => {
    // Pergunta antes de deletar
    Alert.alert(
      "Deletar Tarefa", // Título
      "Você tem certeza que quer deletar esta tarefa?", // Mensagem
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Deletar", 
          onPress: async () => {
            try {
              // Chama a nossa nova rota DELETE
              await axios.delete(`${API_URL}/tarefas/${id}`);
              fetchTarefas(); // Recarrega a lista
            } catch (error) {
              console.error('Erro ao deletar tarefa:', error);
              alert('Não foi possível deletar a tarefa.');
            }
          },
          style: "destructive" 
        }
      ]
    );
  };

  // Função para renderizar o item da lista
  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.tarefaItem}
      onPress={() => toggleTarefa(item._id, item.concluida)}
    >
      <View style={styles.tarefaTextoContainer}> 
        <Text style={[
          styles.tarefaTitulo, 
          item.concluida ? styles.tarefaConcluida : null // Estilo dinâmico
        ]}>
          {item.titulo}
        </Text>
        <Text style={styles.tarefaConcluidaText}>{item.concluida ? '✅ Concluída' : '◻️ Pendente'}</Text>
      </View>
      
      <TouchableOpacity 
        style={styles.deleteButton} 
        onPress={() => deletarTarefa(item._id)}
      >
        <Text style={styles.deleteButtonText}>❌</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  // Roda a função fetchTarefas() assim que o componente é montado
  useEffect(() => {
    fetchTarefas();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Minhas Tarefas</Text>

      {/* Formulário para nova tarefa */}
      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="Digite o título da tarefa..."
          value={novoTitulo}
          onChangeText={setNovoTitulo}
        />
        {/* Botão para recarregar */}
      <TouchableOpacity title="Adicionar" onPress={adicionarTarefa} style={styles.buttonAdd} activeOpacity={0.6} >
        <Text style={styles.buttonAddText}>Adicionar</Text>
      </TouchableOpacity>
      </View>

      {/* Lista de Tarefas */}
      {loading ? (
        <ActivityIndicator size="large" color="#32a8c5ff" />
      ) : (
        <FlatList
          data={tarefas}
          keyExtractor={(item) => item._id} // Usa o _id do MongoDB como chave
          renderItem={renderItem} 
          ListEmptyComponent={<Text>Nenhuma tarefa encontrada.</Text>}
        />
      )}

      {/* Botão para recarregar */}
      <TouchableOpacity title="Recarregar Lista" onPress={fetchTarefas} style={styles.buttonReload} activeOpacity={0.6} >
        <Text style={styles.buttonReloadText}>Recarregar lista</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

// Estilos
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0e4857ff',
    padding: 20,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#add5f7ff',
  },
  formContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#226666ff',
    backgroundColor: '#8aceceff',
    padding: 10,
    borderRadius: 10,
    marginRight: 10,
  },

  buttonReload: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#1e85adff',
    color: '#eaffffff',
    padding: 20,
  },

  buttonReloadText:{
    color:  '#eaffffff',
    fontSize: 16,
  },

  tarefaConcluidaText: {
    color:  '#eaffffff',
  },



  buttonAdd: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: '#1e85adff',
    color: '#eaffffff',
    padding: 15,
  },

  buttonAddText:{
    color: '#eaffffff',
    fontSize: 16,
  },

  tarefaItem: {
    backgroundColor: '#20627cff',
  
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2, // Sombra para Android
    
  },

  // NOVO! Container para o texto
  tarefaTextoContainer: {
    flex: 1, // Ocupa o máximo de espaço, empurrando o X para a direita
  },

  tarefaTitulo: {
    fontSize: 16,
    color: '#add5f7ff',
  },

  // NOVO! Estilo para quando a tarefa está concluída
  tarefaConcluida: {
    textDecorationLine: 'line-through',
    color: '#749097ff',
  },

  // NOVO! Estilos para o botão de deletar
  deleteButton: {
    padding: 5,
    marginLeft: 10,
  },
  deleteButtonText: {
    fontSize: 18,
    color: 'red'
  },
});