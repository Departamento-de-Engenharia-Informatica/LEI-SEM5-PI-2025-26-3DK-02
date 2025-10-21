# Resumo da classificação por niveis dos vários diagramas

## 1. Context Diagram – Nível 1
O **Context Diagram** representa o sistema no seu ecossistema, mostrando os atores externos e sistemas com os quais interage. Neste caso, 

## 2. Container Diagram – Nível 2
O **Container Diagram** detalha os containers internos do sistema, como API, Domain Service, Repository e Database, mostrando responsabilidades e tecnologias utilizadas. É considerado **nível 2**, pois permite entender **como o sistema está estruturado internamente**, facilitando a comunicação entre desenvolvedores e arquitetos e mostrando a separação de camadas segundo a **Onion Architecture**.

## 3. Component Diagram – Nível 3
O **Component Diagram** ... É de **nível 3** e tem como objetivo detalhar **a modularidade interna da camada de serviço e suas dependências**, mantendo o núcleo de domínio isolado das camadas externas.

## 4. Sequence Diagram – Nível 4
O **Sequence Diagram** ... É considerado **nível 4**, pois mostra **a ordem das mensagens entre componentes internos**, essencial para entender a execução de casos de uso no backend.

## 5. System Sequence Diagram (SSD) – Nível 4
O **SSD** mostra a interação entre o ator (`Port Authority Officer`) e o sistema, focando apenas nas mensagens enviadas e recebidas pelo sistema. Também é de **nível 4**, e é usado para **verificar os requisitos funcionais e a interface do sistema**, sem detalhar ainda a implementação interna.

