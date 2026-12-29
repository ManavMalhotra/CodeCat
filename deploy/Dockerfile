# Runtime image shared by all six services. JARs are built on the dev machine by deploy.sh.
FROM eclipse-temurin:17-jre-alpine
RUN adduser -D app
ARG SERVICE
COPY jars/${SERVICE}.jar /app/app.jar
USER app
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
