// DTO para a exportação de dados do utilizador
export interface UserDataDto {
  email: string;
  name: string;
  foto: string;
  role: string;
  status: string;
}

// DTO para o histórico de pedidos de auditoria
export interface UserDataRequestDto {
  id: string;
  userEmail: string;
  requestType: 'Export' | 'Rectification' | 'Deletion';
  requestedAt: string;
}

// DTO para enviar a retificação
export interface RectifyDataRequest {
  name: string;
  foto: string;
}
