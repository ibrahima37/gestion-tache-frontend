export interface NotificationDto{
  id: string; 
  destinataireId: string;
  tacheId: string;
  titre: string;
  message: string;
  lue: boolean;
  dateCreation: string;
}

export interface CreerNotificationDto {
  destinataireId: string;
  tacheId: string;
  titre: string;
  message?: string;
}