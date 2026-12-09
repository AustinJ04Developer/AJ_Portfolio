package com.nexus.portfolio.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Objects;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class StorageService {

    private final Path rootDir;

    public StorageService(@Value("${nexus.storage.local-path:../../infrastructure/storage/local-uploads}") String localPath)
        throws IOException {
        this.rootDir = Paths.get(localPath).toAbsolutePath().normalize();
        Files.createDirectories(this.rootDir);
    }

    public String store(MultipartFile file) throws IOException {
        String original = Objects.requireNonNullElse(file.getOriginalFilename(), "upload.bin");
        String safeName = original.replaceAll("[^a-zA-Z0-9._-]", "_");
        String storageKey = UUID.randomUUID() + "_" + safeName;
        Path target = rootDir.resolve(storageKey).normalize();
        if (!target.startsWith(rootDir)) {
            throw new SecurityException("Invalid storage path");
        }
        Files.copy(file.getInputStream(), target);
        return storageKey;
    }

    public byte[] load(String storageKey) throws IOException {
        Path target = rootDir.resolve(storageKey).normalize();
        if (!target.startsWith(rootDir) || !Files.exists(target)) {
            return null;
        }
        return Files.readAllBytes(target);
    }

    public void delete(String storageKey) throws IOException {
        Path target = rootDir.resolve(storageKey).normalize();
        if (target.startsWith(rootDir)) {
            Files.deleteIfExists(target);
        }
    }
}
