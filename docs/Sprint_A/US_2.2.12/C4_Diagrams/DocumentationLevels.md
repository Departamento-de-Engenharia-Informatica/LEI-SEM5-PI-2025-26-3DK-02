# Resumo da classificação por níveis dos vários diagramas

**Context Diagram – Nível 1**  
O Context Diagram mostra o Port Management System no seu ecossistema: o ator principal (Logistics Operator) que regista/atualiza Physical Resources e quaisquer sistemas externos relevantes (por exemplo, Maintenance Management System para sincronização de status de manutenção e IoT Sensor Platform para monitorização em tempo real). Este nível 1 é usado para comunicar rapidamente a stakeholders quem usa o sistema e quais dependências externas ele tem.

**Container Diagram – Nível 2**  
O Container Diagram explica a organização interna do sistema em containers: API (endpoints REST), PhysicalResource Service (lógica de domínio), Repository (persistência via EF Core) e Database (armazenamento relacional). É um nível 2 porque mostra responsabilidades, fronteiras tecnológicas e como os containers interagem — informação útil para arquitetos e equipas de desenvolvimento durante a implementação.

**Component Diagram – Nível 3**  
O Component Diagram foca nos componentes dentro dos containers relevantes: `PhysicalResourceController`, `PhysicalResourceService`, `PhysicalResource` (Aggregate Root), `PhysicalResourceId`, `ResourceType` e `ResourceStatus` (enums), `PhysicalResourceRepository`, DTOs e `UnitOfWork`. Sendo nível 3, detalha a modularização interna e as dependências entre componentes, clarificando onde a lógica de negócio vive e como a persistência e os DTOs são usados.

**Class Diagram – Nível 4**  
O Class Diagram apresenta a estrutura completa das classes do domínio, incluindo `PhysicalResource`, `PhysicalResourceId`, `ResourceType` (enum), `ResourceStatus` (enum), todos os DTOs (CreatePhysicalResourceDto, UpdatePhysicalResourceDto, PhysicalResourceDto), interfaces de repositório e serviços. Este nível 4 detalha atributos, métodos, relações (composição, agregação, dependência) e regras de negócio (Code único, OperationalCapacity >= 0, não modificar se inativo), sendo essencial para desenvolvimento e manutenção do código.

**Sequence Diagram – Nível 4 (Create Physical Resource)**  
O Sequence Diagram mostra o fluxo de execução detalhado do backend para criar um Physical Resource, enumerando as mensagens entre Controller → Service → PhysicalResource (entity) → Repository → Database e o Commit via UnitOfWork. É um nível 4 porque evidencia a ordem e a dependência temporal das operações internas, incluindo validações de regras de negócio (Code único, OperationalCapacity >= 0, Type válido) essenciais para garantir consistência e controlo de erros.

**Sequence Diagram (Update) – Nível 4**  
O Sequence Diagram de atualização mostra o fluxo completo para modificar um Physical Resource existente, incluindo verificação de estado ativo (Active = true), validação de dados, atualização da entidade (UpdateInfo, UpdateStatus) e persistência. É um nível 4 que detalha as regras de negócio que impedem modificação de recursos inativos.

**System Sequence Diagram (SSD) – Nível 4**  
O SSD descreve a interação entre o ator (Logistics Operator) e o sistema como uma caixa preta, focando nas mensagens de alto nível (createPhysicalResource, updatePhysicalResource, getPhysicalResourceById, getAllPhysicalResources, getByType, getByStatus) e nas respostas (success/validation errors). Também classificado como nível 4, o SSD é útil para validar requisitos funcionais e definir os inputs/outputs antes de detalhar a implementação.

---

## Níveis de Abstração C4

**Nível 1 - Context:** Mostra o sistema no seu ambiente, com utilizadores e sistemas externos.  
**Nível 2 - Container:** Detalha os principais containers (aplicações, bases de dados) e como comunicam.  
**Nível 3 - Component:** Mostra os componentes dentro de cada container e as suas responsabilidades.  
**Nível 4 - Code:** Diagramas de classes e sequência que mostram a implementação detalhada.

## Diagramas Disponíveis para US 2.2.12

1. **Context.puml** - Nível 1
2. **Container.puml** - Nível 2
3. **Component.puml** - Nível 3
4. **ClassDiagram.puml** - Nível 4
5. **SystemSequenceDiagram.puml** - Nível 4
6. **SequenceDiagram.puml** (Create) - Nível 4
7. **SequenceDiagram_Update.puml** (Update) - Nível 4


