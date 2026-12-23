
pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        timestamps()
        disableConcurrentBuilds()
        timeout(time: 30, unit: 'MINUTES')
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Downloading RAKHIFY source code...'
                checkout scm
            }
        }

        stage('Validate Project') {
            steps {
                echo 'Checking RAKHIFY project files...'

                sh '''
                    test -f docker-compose.yml
                    test -f frontend/Dockerfile
                    test -f backend/Dockerfile
                    test -f backend/package.json
                    test -f backend/server.js

                    echo "Project files verified!"
                '''
            }
        }

        stage('Validate Docker Compose') {
            steps {
                echo 'Validating Docker Compose configuration...'

                sh '''
                    if [ ! -f backend/.env ]; then
                        echo "ERROR: backend/.env is missing!"
                        echo "Configure the backend environment securely on Jenkins/EC2."
                        exit 1
                    fi

                    docker compose config -q

                    echo "Docker Compose configuration is valid!"
                '''
            }
        }

        stage('Build Docker Images') {
            steps {
                echo 'Building RAKHIFY Docker images...'

                sh '''
                    docker compose build
                '''
            }
        }

        stage('Deploy RAKHIFY') {
            steps {
                echo 'Deploying RAKHIFY containers...'

                sh '''
                    docker compose up -d --remove-orphans
                '''
            }
        }

        stage('Health Check') {
            steps {
                echo 'Checking RAKHIFY application health...'

                sh '''
                    for i in $(seq 1 30)
                    do
                        if curl -fsS http://127.0.0.1/api/health; then
                            echo ""
                            echo "RAKHIFY is healthy!"
                            exit 0
                        fi

                        echo "Waiting for RAKHIFY... ($i/30)"
                        sleep 5
                    done

                    echo "RAKHIFY health check failed!"
                    docker compose logs --tail=100
                    exit 1
                '''
            }
        }
    }

    post {
        success {
            echo 'RAKHIFY CI/CD PIPELINE SUCCESSFUL!'
            echo 'Application deployed successfully.'
        }

        failure {
            echo 'RAKHIFY CI/CD PIPELINE FAILED!'
            echo 'Check Jenkins console output.'
        }

        always {
            sh '''
                docker compose ps || true
            '''
        }
    }
}
