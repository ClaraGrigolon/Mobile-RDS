Ana Clara Grigolon Dutra Rosa

1. Foram criadas as funções validateTask e handleSubmit para evitar a repetição da validação do título e do controle de submissão.
2. Foi feita a função apiRequest para centralizar as requisições de API, auxiliando na padronização de como os erros aparecem.
3. O useCallback foi usado para  memorizar a função e não permitir que ela seja recriada diversas vezes.
4. Foi implementado o setTasks, evitando requisições desnecessárias à API e atualizando apenas os itens afetados.
5. Para esse projeto, é melhor manter as requisições junto da lógica de estado, mas em um projeto maior é melhor separá-los para maior possibilidade de reutilização do código.