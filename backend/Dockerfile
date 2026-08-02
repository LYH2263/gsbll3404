# ---------- Build stage ----------
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY settings.xml /usr/share/maven/ref/settings.xml
COPY pom.xml .
RUN mvn -s /usr/share/maven/ref/settings.xml dependency:go-offline -B
COPY src ./src
COPY .mvn ./.mvn
COPY mvnw ./
# NOTE: -DskipTests 仅在 Docker 镜像构建阶段允许使用；
#       CI 流水线与 make test-backend 严禁跳过测试。
RUN mvn -s /usr/share/maven/ref/settings.xml package -DskipTests -B

# ---------- Runtime stage ----------
FROM eclipse-temurin:17-jre
WORKDIR /app

# 安装 curl 用于容器健康检查（基础镜像默认不含 curl/wget）
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "-Dfile.encoding=UTF-8", "app.jar"]
