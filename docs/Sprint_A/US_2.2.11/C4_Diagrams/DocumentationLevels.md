# Resumo da classificação por niveis dos vários diagramas

**Context Diagram – Nível 1**  
O Context Diagram mostra o Port Management System no seu ecossistema: o ator principal (Port Authority Officer) que cria/atualiza Vessel Types e quaisquer sistemas externos relevantes (por exemplo, um External Vessel Registry para consultas/validações). Este nível 1 é usado para comunicar rapidamente a stakeholders quem usa o sistema e quais dependências externas ele tem.

**Container Diagram – Nível 2**  
O Container Diagram explica a organização interna do sistema em containers: API (endpoints REST), VesselType Service (lógica de domínio), Repository (persistência via EF Core) e Database (armazenamento relacional). É um nível 2 porque mostra responsabilidades, fronteiras tecnológicas e como os containers interagem — informação útil para arquitetos e equipas de desenvolvimento durante a implementação.

**Component Diagram – Nível 3**  
O Component Diagram foca nos componentes dentro dos containers relevantes: `VesselTypesController`, `VesselTypeService`, `VesselTypeRepository`, DTOs e `UnitOfWork`. Sendo nível 3, detalha a modularização interna e as dependências entre componentes, clarificando onde a lógica de negócio vive e como a persistência e os DTOs são usados.

**Sequence Diagram – Nível 4 (Create Vessel Type)**  
O Sequence Diagram mostra o fluxo de execução detalhado do backend para criar um Vessel Type, enumerando as mensagens entre Controller → Service → Repository → Database e o Commit via UnitOfWork. É um nível 4 porque evidencia a ordem e a dependência temporal das operações internas essenciais para garantir consistência e controlo de erros.

**System Sequence Diagram (SSD) – Nível 4**  
O SSD descreve a interação entre o ator (Port Authority Officer) e o sistema como uma caixa preta, focando nas mensagens de alto nível (create/update/search) e nas respostas (success/validation errors). Também classificado como nível 4, o SSD é útil para validar requisitos funcionais e definir os inputs/outputs antes de detalhar a implementação.


