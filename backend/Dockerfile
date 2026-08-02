FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY settings.xml /usr/share/maven/ref/settings.xml
COPY pom.xml .
RUN mvn -s /usr/share/maven/ref/settings.xml dependency:go-offline -B
COPY src ./src
# 注意：仅本地 image build 阶段允许 -DskipTests（加速构建）；
# CI 中禁止跳过测试（见 Makefile: test-backend / 后续 CI 流水线）。
RUN mvn -s /usr/share/maven/ref/settings.xml package -DskipTests -B

FROM eclipse-temurin:17-jre
WORKDIR /app
# 基座 eclipse-temurin:17-jre 默认不含 curl，
# 安装 curl 以便 docker-compose healthcheck 真实可用。
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "-Dfile.encoding=UTF-8", "app.jar"]
