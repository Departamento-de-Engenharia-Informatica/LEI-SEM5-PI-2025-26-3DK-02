$choice = Read-Host "Queres correr 'frontend', 'backend'?"

switch ($choice.ToLower()) {
    "backend" {
        dotnet build
        cd backend
        cd MainAPI
        dotnet run
    }
    "frontend" {
        cd frontend
        npm start
    }
    "Iarti"{
        dotnet build
        cd backend
        cd IartiAPI
        dotnet run
    }
    default {
        Write-Host "Opção inválida. Escreve 'frontend', 'backend' ou 'todos'."
    }
}
