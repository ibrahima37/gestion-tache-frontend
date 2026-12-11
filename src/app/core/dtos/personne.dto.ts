import { ProfilDto } from "./profil.dto";

export interface PersonneDto{
    id: string;
    nom: string;
    prenoms: string;
    email: string;
    motDePasse: string;
    telephone?: string;
    adresse?: string;
    dateCreation: Date;
    dateModification?: string;
    statut: boolean;
    profils: ProfilDto[];
    creePar?: string;
    modifierPar?: string;
}

export interface CreerPersonneDto {
    nom: string;
    prenoms: string;
    email: string;
    motDePasse: string;
    telephone?: string;
    adresse?: string;
}

export interface LoginRequest{
    email: string;
    motDePasse: string;
}

export interface ReinitialisationMotDePasseDto {
    token: string;
    nouveauMotDePasse: string;
    confirmationMotDePasse: string;
}

 export interface ChangerMotDePasseDto {
    ancienMotDePasse: string;
    nouveauMotDePasse: string;
    confirmationMotDePasse: string;
 }

 export interface AuthResponse{
    
    token: string;

    personneId: string;

    nom: string;

    prenoms: string;

    email: string;

    profils: ProfilDto[];

 }