pipeline {
  agent {
    kubernetes {
      yaml '''
apiVersion: v1
kind: Pod
spec:
  serviceAccountName: jenkins-deployer
  containers:
    - name: kubectl
      image: alpine/k8s:1.37.0
      command: ["sleep"]
      args: ["infinity"]
      resources:
        requests:
          memory: 64Mi
        limits:
          memory: 256Mi
'''
    }
  }
  parameters {
    string(name: 'IMAGE_TAG', defaultValue: '', description: 'Full commit ID to deploy')
  }
  environment {
    IMAGE = 'ghcr.io/abhishekchaudhary9870/shop-api'
  }
  stages {
    stage('Validate') {
      steps {
        container('kubectl') {
          sh 'echo "$IMAGE_TAG" | grep -Eq "^[0-9a-f]{40}$"'
        }
      }
    }
    stage('Deploy') {
      steps {
        container('kubectl') {
          sh 'kubectl set image deployment/api api="$IMAGE:$IMAGE_TAG" -n default'
        }
      }
    }
    stage('Verify') {
      steps {
        container('kubectl') {
          sh 'kubectl rollout status deployment/api -n default --timeout=90s'
          sh "curl -fsS --max-time 5 http://api.default.svc.cluster.local:3000/orders -o /dev/null"
        }
      }
      post {
        failure {
          container('kubectl') {
            sh 'kubectl rollout undo deployment/api -n default'
          }
        }
      }
    }
  }
}
