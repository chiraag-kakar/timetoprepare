---
tags: ["pod", "deployment", "probes", "requests and limits"]
sources: [["Kubernetes: liveness, readiness and startup probes", "https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/"], ["Kubernetes: resource management for pods", "https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/"], ["Kubernetes: deployments", "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"]]
checked: "2027-01-01"
---

You tell a good waiter: “There should always be three full glasses on this table.” You do not say how. He looks, fills, replaces broken ones, and looks again. **Kubernetes** is this waiter. You write down the wished state, and controllers compare it with reality in an endless loop.

## The five words you need
- **Pod**: one or more containers that live and die together. It has its own address, and it is replaceable.
- **Deployment**: “three pods of this version”. It replaces them step by step.
- **Service**: one stable name in front of changing pods.
- **Ingress** or gateway: the door from outside.
- **ConfigMap and Secret**: settings and passwords, separate from the image. A Secret is only coded and not encrypted, unless you switch that on.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: shop }
spec:
  replicas: 3
  selector: { matchLabels: { app: shop } }
  template:
    metadata: { labels: { app: shop } }
    spec:
      containers:
        - name: shop
          image: registry.example/shop:1.8.2
          ports: [{ containerPort: 8080 }]
          readinessProbe: { httpGet: { path: /ready, port: 8080 } }
          livenessProbe: { httpGet: { path: /alive, port: 8080 }, periodSeconds: 10 }
          resources:
            requests: { cpu: 250m, memory: 256Mi }
            limits: { memory: 512Mi }
```

## Two questions, two probes
- **Ready?** “May I get requests?” If no, the pod gets none, but it goes on living.
- **Alive?** “Am I stuck for ever?” If no, the container is restarted.

**The classic disaster:** the liveness check asks the database. The database is slow for 30 seconds. All 50 pods fail the check, all restart together, all open new connections at once, and the database goes down completely. So: liveness looks only at the process itself.

## Requests and limits, with numbers
The **request** is what is reserved. The scheduler only looks at this. A machine with 4 cores and 16 GB, pods with 250m and 256 MB: by processor 16 pods fit, by memory 64. So at most 16, a little fewer, because the system needs some itself.

The **limit** is the wall:
- Too much memory: the container is **killed** (`OOMKilled`, exit code 137).
- Too much processor: it is **slowed down**. Requests get slow without any visible reason. Many teams therefore set no processor limit.

## A new version, step by step
With 3 pods and the defaults (25 % more, 25 % fewer, rounded up and down): one new pod is started. When it is ready, one old one is stopped. Then the next.

What can go wrong: an old pod gets the signal to stop, but for a second requests still arrive. Without a pause before stopping, these fail. See [Graceful shutdown](/lessons/graceful-shutdown).

Back again: `kubectl rollout undo deployment/shop`.

## When it does not run: four commands
```
kubectl get pods                     what state?
kubectl describe pod shop-7d…        why? read the events at the end
kubectl logs shop-7d… --previous     the last words before the crash
kubectl top pod                      how much does it use?
```
`ImagePullBackOff`: wrong name or no right to read. `CrashLoopBackOff`: it starts and dies. `Pending`: no machine has enough room for the request.

## When not to use it
Three services and no team for the platform: take a managed container service or one machine with Docker. Kubernetes solves problems that you get with many services, and brings its own from the first day.

## Interview questions
**What is the difference between readiness and liveness?** Readiness decides about requests, liveness about restarts. A missing database makes a pod not ready. It is not a reason to restart it, because the restart does not repair the database.

**Your pod is killed again and again with code 137. What do you do?** 137 means killed from outside with signal 9 (128 + 9). Usually the reason is memory. It can also be a pod that did not stop in time, or a failed liveness check. Look with `describe`: does it say `OOMKilled`? Then compare the use over time with the limit. If it grows steadily, it is a leak. If it is a peak, raise the limit or work on less data at once.

**How does a request find a pod?** From the gateway to the Service, which has a stable name. The list of its ready pods is kept up to date on every machine, and one of them is chosen. Pods that are not ready are not in the list.

**You scale by processor use, but the service gets slow before. Why?** It probably waits for something, such as a database, and uses little processor. Scale by something that describes the waiting: requests at the same time, or the length of the queue. And check whether more pods only put more load on the same database.
