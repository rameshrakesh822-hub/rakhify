variable "aws_region" {
  description = "AWS region for RAKHIFY"
  type        = string
  default     = "ap-south-1"
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro"
}

variable "project_name" {
  description = "Project name"
  type        = string
  default     = "rakhify"
}

variable "volume_size" {
  description = "EC2 root volume size in GB"
  type        = number
  default     = 20
}