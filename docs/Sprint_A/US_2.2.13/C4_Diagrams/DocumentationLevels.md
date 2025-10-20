# Resumo da classificação por niveis dos vários diagramas

**Context Diagram – Nível 1**  
O Context Diagram situa o Port Management System no seu ambiente, mostrando o **Logistics Operator** como ator que cria e gere qualifications e referenciando sistemas externos relevantes (por exemplo, um sistema HR). Este nível 1 explica rapidamente quais são os utilizadores e dependências externas do sistema, útil para stakeholders.

**Container Diagram – Nível 2**  
O Container Diagram descreve a estrutura interna do sistema em containers: API (endpoints REST), Domain Service (QualificationService), Repository (EF Core) e Database. É um nível 2 que revela responsabilidades, tecnologias e fronteiras entre camadas, facilitando o planeamento da implementação.

**Component Diagram – Nível 3**  
O Component Diagram detalha os componentes internos em cada container (controller, service, repository, DTOs, UnitOfWork). Sendo nível 3, clarifica a modularização e as dependências entre componentes, onde a lógica de domínio .

**Sequence Diagram – Nível 4 (Create Qualification)**  
O Sequence Diagram mostra o fluxo concreto de criação de uma qualification no backend (Controller → Service → Repository → Database → UnitOfWork), incluindo persistência e commit. É nível 4 porque expõe a ordem temporal das operações internas essenciais à consistência do caso de uso.

**System Sequence Diagram (SSD) – Nível 4**  
O SSD apresenta a interação ator ↔ sistema como caixa-preta (create/update/search), destacando mensagens de alto nível e respostas (sucesso/erros). Também categorizado como nível 4, é usado para validar requisitos funcionais e contratuais de entrada/saída antes de detalhar a implementação.


