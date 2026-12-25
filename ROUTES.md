# Operator signal paths

Arrows run from modulator to destination. Dotted lines carry one sample of feedback. See ENGINE.md for verification.

## Algorithm 1 

```mermaid
flowchart TD
  OP6 --> OP5
  OP5 --> OP4
  OP4 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP6 -.-> OP6
```

## Algorithm 2 

```mermaid
flowchart TD
  OP6 --> OP5
  OP5 --> OP4
  OP4 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP2 -.-> OP2
```

## Algorithm 3 

```mermaid
flowchart TD
  OP6 --> OP5
  OP5 --> OP4
  OP3 --> OP2
  OP2 --> OP1
  OP1 --> Mix
  OP4 --> Mix
  OP6 -.-> OP6
```

## Algorithm 4 

```mermaid
flowchart TD
  OP6 --> OP5
  OP5 --> OP4
  OP3 --> OP2
  OP2 --> OP1
  OP1 --> Mix
  OP4 --> Mix
  OP4 -.-> OP6
```

## Algorithm 5 

```mermaid
flowchart TD
  OP6 --> OP5
  OP4 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP5 --> Mix
  OP6 -.-> OP6
```

## Algorithm 6 

```mermaid
flowchart TD
  OP6 --> OP5
  OP4 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP5 --> Mix
  OP5 -.-> OP6
```

## Algorithm 7 

```mermaid
flowchart TD
  OP6 --> OP5
  OP5 --> OP3
  OP4 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP6 -.-> OP6
```

## Algorithm 8 

```mermaid
flowchart TD
  OP6 --> OP5
  OP5 --> OP3
  OP4 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP4 -.-> OP4
```

## Algorithm 9 

```mermaid
flowchart TD
  OP6 --> OP5
  OP5 --> OP3
  OP4 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP2 -.-> OP2
```

## Algorithm 10 

```mermaid
flowchart TD
  OP6 --> OP4
  OP5 --> OP4
  OP3 --> OP2
  OP2 --> OP1
  OP1 --> Mix
  OP4 --> Mix
  OP3 -.-> OP3
```

## Algorithm 11 

```mermaid
flowchart TD
  OP6 --> OP4
  OP5 --> OP4
  OP3 --> OP2
  OP2 --> OP1
  OP1 --> Mix
  OP4 --> Mix
  OP6 -.-> OP6
```

## Algorithm 12 

```mermaid
flowchart TD
  OP6 --> OP3
  OP5 --> OP3
  OP4 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP2 -.-> OP2
```

## Algorithm 13 

```mermaid
flowchart TD
  OP6 --> OP3
  OP5 --> OP3
  OP4 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP6 -.-> OP6
```

## Algorithm 14 

```mermaid
flowchart TD
  OP6 --> OP4
  OP5 --> OP4
  OP4 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP6 -.-> OP6
```

## Algorithm 15 

```mermaid
flowchart TD
  OP6 --> OP4
  OP5 --> OP4
  OP4 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP2 -.-> OP2
```

## Algorithm 16 

```mermaid
flowchart TD
  OP6 --> OP5
  OP4 --> OP3
  OP5 --> OP1
  OP3 --> OP1
  OP2 --> OP1
  OP1 --> Mix
  OP6 -.-> OP6
```

## Algorithm 17 

```mermaid
flowchart TD
  OP6 --> OP5
  OP4 --> OP3
  OP5 --> OP1
  OP3 --> OP1
  OP2 --> OP1
  OP1 --> Mix
  OP2 -.-> OP2
```

## Algorithm 18 

```mermaid
flowchart TD
  OP6 --> OP5
  OP5 --> OP4
  OP4 --> OP1
  OP3 --> OP1
  OP2 --> OP1
  OP1 --> Mix
  OP3 -.-> OP3
```

## Algorithm 19 

```mermaid
flowchart TD
  OP6 --> OP5
  OP6 --> OP4
  OP3 --> OP2
  OP2 --> OP1
  OP1 --> Mix
  OP4 --> Mix
  OP5 --> Mix
  OP6 -.-> OP6
```

## Algorithm 20 

```mermaid
flowchart TD
  OP6 --> OP4
  OP5 --> OP4
  OP3 --> OP2
  OP3 --> OP1
  OP1 --> Mix
  OP2 --> Mix
  OP4 --> Mix
  OP3 -.-> OP3
```

## Algorithm 21 

```mermaid
flowchart TD
  OP6 --> OP5
  OP6 --> OP4
  OP3 --> OP2
  OP3 --> OP1
  OP1 --> Mix
  OP2 --> Mix
  OP4 --> Mix
  OP5 --> Mix
  OP3 -.-> OP3
```

## Algorithm 22 

```mermaid
flowchart TD
  OP6 --> OP5
  OP6 --> OP4
  OP6 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP4 --> Mix
  OP5 --> Mix
  OP6 -.-> OP6
```

## Algorithm 23 

```mermaid
flowchart TD
  OP6 --> OP5
  OP6 --> OP4
  OP3 --> OP2
  OP1 --> Mix
  OP2 --> Mix
  OP4 --> Mix
  OP5 --> Mix
  OP6 -.-> OP6
```

## Algorithm 24 

```mermaid
flowchart TD
  OP6 --> OP5
  OP6 --> OP4
  OP6 --> OP3
  OP1 --> Mix
  OP2 --> Mix
  OP3 --> Mix
  OP4 --> Mix
  OP5 --> Mix
  OP6 -.-> OP6
```

## Algorithm 25 

```mermaid
flowchart TD
  OP6 --> OP5
  OP6 --> OP4
  OP1 --> Mix
  OP2 --> Mix
  OP3 --> Mix
  OP4 --> Mix
  OP5 --> Mix
  OP6 -.-> OP6
```

## Algorithm 26 

```mermaid
flowchart TD
  OP6 --> OP4
  OP5 --> OP4
  OP3 --> OP2
  OP1 --> Mix
  OP2 --> Mix
  OP4 --> Mix
  OP6 -.-> OP6
```

## Algorithm 27 

```mermaid
flowchart TD
  OP6 --> OP4
  OP5 --> OP4
  OP3 --> OP2
  OP1 --> Mix
  OP2 --> Mix
  OP4 --> Mix
  OP3 -.-> OP3
```

## Algorithm 28 

```mermaid
flowchart TD
  OP5 --> OP4
  OP4 --> OP3
  OP2 --> OP1
  OP1 --> Mix
  OP3 --> Mix
  OP6 --> Mix
  OP5 -.-> OP5
```

## Algorithm 29 

```mermaid
flowchart TD
  OP6 --> OP5
  OP4 --> OP3
  OP1 --> Mix
  OP2 --> Mix
  OP3 --> Mix
  OP5 --> Mix
  OP6 -.-> OP6
```

## Algorithm 30 

```mermaid
flowchart TD
  OP5 --> OP4
  OP4 --> OP3
  OP1 --> Mix
  OP2 --> Mix
  OP3 --> Mix
  OP6 --> Mix
  OP5 -.-> OP5
```

## Algorithm 31 

```mermaid
flowchart TD
  OP6 --> OP5
  OP1 --> Mix
  OP2 --> Mix
  OP3 --> Mix
  OP4 --> Mix
  OP5 --> Mix
  OP6 -.-> OP6
```

## Algorithm 32 

```mermaid
flowchart TD
  OP1 --> Mix
  OP2 --> Mix
  OP3 --> Mix
  OP4 --> Mix
  OP5 --> Mix
  OP6 --> Mix
  OP6 -.-> OP6
```
