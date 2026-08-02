FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY settings.xml /usr/share/maven/ref/settings.xml
COPY pom.xml .
RUN mvn -s /usr/share/maven/ref/settings.xml dependency:go-offline -B
COPY src ./src
# 注意：仅镜像构建（image build）允许 -DskipTests；
# CI 与本地测试一律使用 ./mvnw test，禁止 -DskipTests（见根目录 Makefile 与 README「工程化」章节）。
RUN mvn -s /usr/share/maven/ref/settings.xml package -DskipTests -B

FROM eclipse-temurin:17-jre
# 基座镜像默认不含 curl/wget，安装 curl 以保证 compose healthcheck 真实可用
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "-Dfile.encoding=UTF-8", "app.jar"]
