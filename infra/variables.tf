variable "aws_region" {
  description = "Région AWS utilisée par AWS Academy"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Nom du projet"
  type        = string
  default     = "cicd-app"
}

variable "instance_type" {
  description = "Type d'instance EC2"
  type        = string
  default     = "t2.micro"
}

variable "public_key_path" {
  description = "Chemin vers la clé publique SSH"
  type        = string
  default     = "~/.ssh/awsacademy.pub"
}

variable "app_port" {
  description = "Port exposé par l'application dans le conteneur"
  type        = number
  default     = 3000
}

variable "db_engine" {
  description = "Moteur de base de données : postgres ou mysql"
  type        = string
  default     = "postgres"
}

variable "db_port" {
  description = "Port de la base de données"
  type        = number
  default     = 5432
}

variable "db_name" {
  description = "Nom de la base"
  type        = string
  default     = "appdb"
}

variable "db_username" {
  description = "Utilisateur de la base"
  type        = string
  default     = "appuser"
}

variable "db_password" {
  description = "Mot de passe de la base"
  type        = string
  sensitive   = true
}

db_engine = "mysql"
db_port   = 3306