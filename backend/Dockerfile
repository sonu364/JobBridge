# Build stage
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests -B

# Runtime stage
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN addgroup -S jobbridge && adduser -S jobbridge -G jobbridge
RUN mkdir -p /app/uploads/resumes && chown -R jobbridge:jobbridge /app

COPY --from=build /app/target/*.jar app.jar
USER jobbridge

ENV PORT=8080
ENV JAVA_OPTS="-Xms128m -Xmx350m -XX:+UseContainerSupport"

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD wget -qO- http://localhost:${PORT}/actuator/health | grep -q UP || exit 1

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
