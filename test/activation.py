import numpy as np
import json
import random
import argparse

ACTIVATION_FUNCTIONS = ["ReLU", "Sigmoid", "Tanh"]

def apply_activation(x, fn):
    if fn == "ReLU":
        return np.maximum(0, x)
    elif fn == "Sigmoid":
        return 1 / (1 + np.exp(-x))
    elif fn == "Tanh":
        return np.tanh(x)
    raise ValueError(f"Unknown activation function: {fn}")

def generate_layer(size, layer_id, activation_fn=None):
    pre = np.random.randn(size)

    if activation_fn is None:
        activation_fn = random.choice(ACTIVATION_FUNCTIONS)

    post = apply_activation(pre, activation_fn)
    top_k = post.argsort()[-3:][::-1].tolist()

    return {
        "layer": layer_id,
        "activation_function": activation_fn,
        "pre_activation": pre.tolist(),
        "post_activation": post.tolist(),
        "top_k_neurons": top_k
    }

def generate_network(num_layers=2, neurons=6):
    layers = []
    for i in range(num_layers):
        layers.append(generate_layer(
            size=neurons,
            layer_id=i + 1,
            activation_fn=None  # random or auto
        ))

    return { "layers": layers }

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--layers", type=int, default=2)
    parser.add_argument("--neurons", type=int, default=6)

    args = parser.parse_args()

    network = generate_network(
        num_layers=args.layers,
        neurons=args.neurons
    )

    print(json.dumps(network, indent=2))
