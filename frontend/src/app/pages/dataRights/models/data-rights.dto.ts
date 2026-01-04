export interface UserDataDto {
  email: string;
  name: string;
  foto: string;
  role: string;
  status: string;
}

export interface UserDataRequestDto {
  id: string;
  userEmail: string;
  requestType: 'Export' | 'Rectification' | 'Deletion';
  requestedAt: string;
}

export interface RectifyDataRequest {
  email: string;
  name: string;
  foto: string;
}
