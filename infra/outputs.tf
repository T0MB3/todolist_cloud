output "ec2_public_ip" {
  description = "Adresse IP publique de l'instance EC2"
  value       = aws_instance.app_server.public_ip
}

output "ec2_public_dns" {
  description = "DNS public de l'instance EC2"
  value       = aws_instance.app_server.public_dns
}

output "db_host" {
  description = "Host RDS à utiliser par l'application"
  value       = aws_db_instance.app_db.address
}

output "db_port" {
  description = "Port RDS"
  value       = aws_db_instance.app_db.port
}

output "db_name" {
  description = "Nom de la base"
  value       = aws_db_instance.app_db.db_name
}

output "db_username" {
  description = "Utilisateur de la base"
  value       = aws_db_instance.app_db.username
}