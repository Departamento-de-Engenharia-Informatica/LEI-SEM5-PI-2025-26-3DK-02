$choice = Read-Host "Queres correr 'frontend', 'backend'?"

switch ($choice.ToLower()) {
    "backend" {
        dotnet build
        cd backend
        dotnet run
    }
    "frontend" {
        cd frontend
        npm start
    }
    default {
        Write-Host "Opção inválida. Escreve 'frontend', 'backend' ou 'todos'."
    }
}
