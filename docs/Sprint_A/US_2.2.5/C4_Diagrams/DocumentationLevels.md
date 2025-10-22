# Resumo da Classificação por Níveis dos Vários Diagramas

## 1. Context Diagram – Nível 1
O **Context Diagram** representa o **sistema no seu ecossistema**, mostrando os **atores externos** e **as interações principais**.  
Neste caso, o *Port Management System API* é visto como uma **caixa preta**, que interage diretamente com o **Port Authority Officer** (que regista e atualiza Shipping Agent Organizations) e com o **Shipping Agent Representative** (que recebe notificações e acede ao sistema através das credenciais fornecidas).  
Este diagrama mostra **quem utiliza o sistema** e **com que propósito**, sem expor detalhes técnicos internos.

---

## 2. Container Diagram – Nível 2
O **Container Diagram** detalha a **arquitetura interna do sistema**. Identifica os **principais containers** que o compõem — neste caso, a **API REST**, o **Domain Service**, o **Repository** e a **Database**.  
Cada container representa um **bloco lógico de implementação** dentro da aplicação ASP.NET Core.  
É considerado **nível 2** porque permite compreender **como o sistema está estruturado tecnicamente** e **como os diferentes componentes comunicam entre si** (ex.: API → Service → Repository → Database).  
A sua organização segue os princípios da **Onion Architecture**, mantendo o domínio no centro e isolando dependências externas.

---

## 3. Component Diagram – Nível 3
O **Component Diagram** é o diagrama que aprofunda o conteúdo do **Container Diagram**, mostrando a **modularidade interna** do sistema.  
Neste nível, são identificados componentes como o `ShippingAgentsController`, o `ShippingAgentService`, e os `Repositories` responsáveis pela persistência (`ShippingAgentRepository`, `ShippingAgentRepresentativeRepository`).  
Este diagrama é de **nível 3**, porque detalha **as dependências internas e responsabilidades de cada componente**, demonstrando como a lógica se mantém isolada da camada de infraestrutura.

---

## 4. Sequence Diagram – Nível 4
O **Sequence Diagram** descreve a **sequência de interações entre componentes internos** durante a execução de um caso de uso.  
É considerado **nível 4**, pois representa **a ordem das mensagens trocadas entre controladores, serviços e repositórios**, permitindo visualizar a dinâmica interna do sistema backend durante a execução de operações como *create* ou *update*.

---

## 5. System Sequence Diagram (SSD) – Nível 4
O **System Sequence Diagram (SSD)** mostra a **interação direta entre o ator e o sistema**, sem entrar em detalhes de implementação.  
Neste caso, o `Port Authority Officer` comunica diretamente com o *Port Management System API* para **criar ou atualizar Shipping Agent Organizations**.  
O SSD é também de **nível 4**, pois foca-se na **interface funcional do sistema** — isto é, nas **mensagens enviadas e recebidas** pelo sistema — servindo como ponte entre os requisitos funcionais e o comportamento do backend.
