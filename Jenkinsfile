
pipeline {
    agent any

    options {
        timestamps()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
                bat 'git status'
            }
        }

        stage('Backend Dependencies') {
            steps {
                dir('backend') {
                    bat 'npm ci'
                    bat 'npm ls --depth=0'
                }
            }
        }

        stage('Backend Validation') {
            steps {
                dir('backend') {
                    bat 'node --check server.js'
                }
            }
        }

        stage('Frontend Dependencies') {
            steps {
                dir('frontend') {
                    bat 'npm ci'
                }
            }
        }

        stage('Frontend Build') {
            steps {
                dir('frontend') {
                    bat 'npm run build'
                }
            }
        }

        stage('Build Backend Docker Image') {
            steps {
                bat '"C:\\Users\\Nanda\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe" version'
                bat '"C:\\Users\\Nanda\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe" build -t skillswap-backend:ci ./backend'
            }
        }
    }

    post {
        success {
            echo 'Student SkillSwap CI pipeline completed successfully!'
        }

        failure {
            echo 'Student SkillSwap CI pipeline failed. Check Console Output.'
        }

        always {
            echo 'Jenkins CI pipeline execution finished.'
        }
    }
}
