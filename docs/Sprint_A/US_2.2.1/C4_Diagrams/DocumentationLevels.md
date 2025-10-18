# Resumo da classificação por niveis dos vários diagramas

## 1. Context Diagram – Nível 1
O **Context Diagram** representa o sistema no seu ecossistema, mostrando os atores externos e sistemas com os quais interage. Neste caso, apresenta o **Port Authority Officer** como ator principal e o **External Vessel Registry** como sistema externo para validação de IMO. Este diagrama é de **nível 1** e ajuda a stakeholders e clientes a compreenderem rapidamente **quem usa o sistema e quais são as suas dependências externas**.

## 2. Container Diagram – Nível 2
O **Container Diagram** detalha os conteiners internos do sistema, como API, Domain Service, Repository e Database, mostrando responsabilidades e tecnologias utilizadas. É considerado **nível 2**, pois permite entender **como o sistema está estruturado internamente**, facilitando a comunicação entre desenvolvedores e arquitetos e mostrando a separação de camadas segundo a **Onion Architecture**.

## 3. Component Diagram – Nível 3
O **Component Diagram** foca nos componentes dentro de um conteiner específico, neste caso o **Vessel Service**. Mostra `VesselService`, `IVesselRepository`, DTOs e `UnitOfWork`. É de **nível 3** e tem como objetivo detalhar **a modularidade interna da camada de serviço e suas dependências**, mantendo o núcleo de domínio isolado das camadas externas.

## 4. Sequence Diagram – Nível 4
O **Sequence Diagram** detalha o fluxo de execução de uma operação crítica, como a criação de um Vessel. Apresenta a interação entre `Officer`, `VesselsController`, `VesselService`, `Repository`, `UnitOfWork` e sistema externo. É considerado **nível 4**, pois mostra **a ordem das mensagens entre componentes internos**, essencial para entender a execução de casos de uso no backend.

## 5. System Sequence Diagram (SSD) – Nível 4
O **SSD** mostra a interação entre o ator (`Port Authority Officer`) e o sistema, focando apenas nas mensagens enviadas e recebidas pelo sistema. Também é de **nível 4**, e é usado para **verificar os requisitos funcionais e a interface do sistema**, sem detalhar ainda a implementação interna.

## 6. Database Diagram – Nível 5
O **Database Diagram** apresenta a estrutura de persistência, incluindo tabelas `Vessels` e `VesselTypes` e a relação entre elas. É de **nível 5** e mostra **a camada de infraestrutura**, ajudando a compreender como os dados são armazenados, garantindo consistência com a lógica do domínio e a arquitetura Onion.
