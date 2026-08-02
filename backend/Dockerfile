FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY settings.xml /usr/share/maven/ref/settings.xml
COPY pom.xml .
RUN mvn -s /usr/share/maven/ref/settings.xml dependency:go-offline -B
COPY src ./src
# 注意：-DskipTests 仅允许在 Docker 镜像构建阶段使用；CI 与 make test-backend 禁止跳过测试
RUN mvn -s /usr/share/maven/ref/settings.xml package -DskipTests -B

FROM eclipse-temurin:17-jre
WORKDIR /app
# temurin:17-jre 基座默认不含 curl，安装 curl 以供 compose healthcheck 探测 /api/health
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "-Dfile.encoding=UTF-8", "app.jar"]
