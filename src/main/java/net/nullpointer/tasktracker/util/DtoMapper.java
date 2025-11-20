package net.nullpointer.tasktracker.util;

public interface DtoMapper<T, E> {
    E map(T src);
}
