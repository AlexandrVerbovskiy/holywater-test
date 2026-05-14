import { GraphQLError, ValidationContext } from 'graphql';

export const createDepthLimitRule = (maxDepth: number) => {
  return (context: ValidationContext) => {
    let depth = 0;
    let reported = false;

    return {
      Field: {
        enter(node) {
          if (node.name.value.startsWith('__')) {
            return;
          }

          depth += 1;
          if (!reported && depth > maxDepth) {
            reported = true;
            context.reportError(
              new GraphQLError(
                `Query depth limit exceeded. Max depth: ${maxDepth}.`,
                { nodes: [node] },
              ),
            );
          }
        },
        leave(node) {
          if (node.name.value.startsWith('__')) {
            return;
          }
          depth -= 1;
        },
      },
    };
  };
};

export const createComplexityLimitRule = (maxComplexity: number) => {
  return (context: ValidationContext) => {
    let complexity = 0;
    let reported = false;

    return {
      Field(node) {
        if (node.name.value.startsWith('__')) {
          return;
        }

        complexity += 1;
        if (!reported && complexity > maxComplexity) {
          reported = true;
          context.reportError(
            new GraphQLError(
              `Query complexity limit exceeded. Max complexity: ${maxComplexity}.`,
              { nodes: [node] },
            ),
          );
        }
      },
    };
  };
};
