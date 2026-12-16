
# Etapa 1: compilar la aplicación
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copiar el proyecto y restaurar dependencias
COPY ["Api.csproj", "./"]
RUN dotnet restore "Api.csproj"

# Copiar el resto del código
COPY . .
RUN dotnet publish "Api.csproj" -c Release -o /app/publish

# Etapa 2: ejecutar la aplicación
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:10000
EXPOSE 10000

ENTRYPOINT ["dotnet", "Api.dll"]
