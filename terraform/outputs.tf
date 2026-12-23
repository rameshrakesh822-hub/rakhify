output "ec2_instance_id" {
  description = "RAKHIFY EC2 Instance ID"
  value       = aws_instance.rakhify_server.id
}

output "ec2_public_ip" {
  description = "RAKHIFY EC2 Public IP"
  value       = aws_instance.rakhify_server.public_ip
}

output "ubuntu_ami_id" {
  description = "Selected Ubuntu AMI ID"
  value       = data.aws_ami.ubuntu.id
}

output "ssh_command" {
  description = "SSH connection command"
  value       = "ssh -i kunju.pem ubuntu@${aws_instance.rakhify_server.public_ip}"
}